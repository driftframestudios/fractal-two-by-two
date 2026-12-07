import {catalog, cellFor, flip} from './catalog.ts'
import {MAX_PATH, defaultWork, failure, isRecord, success, type Catalog, type CoreCommand, type Frame, type Result, type Scenario, type Step, type Work} from './types.ts'

export function firstScenario(): Scenario {
  return {revision: 0, area: 'use', comparison: 'task', role: 'business', selections: {task: 'review'}, layouts: {}, paths: {}, work: {...defaultWork}}
}
export function frameAt(s: Scenario, area = s.area, source: Catalog = catalog): Frame {
  const pair = area === 'use' ? s.comparison : source.areas.get(area)!.primary
  return {area, pair, layout: s.layouts[pair] ?? {}, outcome: s.selections[pair]}
}
export function canonicalPath(s: Scenario, area: string, source: Catalog = catalog): Step[] {
  const edge = source.parents.get(area)
  if (!edge) return []
  return [...canonicalPath(s, edge.area, source), {edge: edge.id, from: {area: edge.area, pair: edge.pair, layout: s.layouts[edge.pair] ?? {}, outcome: edge.outcome}}]
}
export const pathAt = (s: Scenario, area = s.area, source: Catalog = catalog): Step[] => s.paths[area] ?? canonicalPath(s, area, source)
export function childDepth(s: Scenario, source: Catalog = catalog) {
  return pathAt(s, s.area, source).filter(step => source.edges.get(step.edge)?.kind === 'child').length
}
export function readWork(value: unknown, area: string): Result<Work> {
  if (isRecord(value)) {
    const field = (v: unknown): v is number | null => v === null || (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= Number.MAX_SAFE_INTEGER)
    const {rate, pace, monthly} = value
    if (field(rate) && field(pace) && field(monthly)) return success({rate, pace, monthly})
  }
  return failure('work', area, 'work', 'A review assumption is outside the accepted range.', 'Use a finite, nonnegative amount or leave the value unknown.')
}
export function reduceScenario(s: Scenario, cmd: CoreCommand, source: Catalog = catalog): Result<Scenario> {
  const frame = frameAt(s, s.area, source), pair = source.pairs.get(frame.pair)!
  switch (cmd.type) {
    case 'select':
    case 'visit': {
      const cell = cellFor(pair, cmd.outcome)
      if (!cell) return failure('outcome', s.area, frame.pair + '.outcome', 'This choice does not belong to the displayed conditions.', 'Choose a square on the current face.')
      const selections = s.selections[frame.pair] === cmd.outcome ? s.selections : {...s.selections, [frame.pair]: cmd.outcome}
      if (cmd.type === 'select') return success(selections === s.selections ? s : {...s, selections})
      const edge = cell.outcome.edge && source.edges.get(cell.outcome.edge)
      if (!edge) return failure('destination', s.area, frame.pair + '.' + cmd.outcome, 'This choice has no next decision area.', 'Read the current recommendation or choose another square.')
      const path = pathAt(s, s.area, source)
      if (path.length >= MAX_PATH) return failure('limit', s.area, 'path', 'This route has reached its limit.', 'Return to an earlier decision or open a decision area directly.')
      const rule = frame.outcome === cmd.outcome && s.rules?.[frame.pair]
      return success({...s, area: edge.to, selections, paths: {...s.paths, [edge.to]: [...path, {edge: edge.id, from: {...frame, outcome: cmd.outcome, ...(rule ? {rule} : {})}}]}})
    }
    case 'reorder':
      if (!['rows', 'cols', 'transpose'].includes(cmd.axis)) return failure('pair', s.area, 'axis', 'This edge cannot be reordered.', 'Choose Swap rows, Swap columns or Swap axes.')
      return success({...s, layouts: {...s.layouts, [frame.pair]: flip(frame.layout, cmd.axis)}})
    case 'replace': {
      const next = source.pairs.get(cmd.pair)
      if (!next || next.area !== s.area || (s.area !== 'use' && cmd.pair !== frame.pair)) {
        return failure('pair', s.area, 'pair', 'The pair “' + cmd.pair + '” has no authored mapping in this area.', 'Keep this face or choose a pair in Compare by.')
      }
      if (cmd.layout !== undefined && (!isRecord(cmd.layout) || Object.entries(cmd.layout).some(([k,v])=>!['rows','cols','transpose'].includes(k) || typeof v!=='boolean'))) {
        return failure('pair',s.area,'layout','The requested axis order is unavailable.','Keep the current order or choose an edge on the face.')
      }
      if (frame.pair === cmd.pair && cmd.layout === undefined) return success(s)
      const layouts=cmd.layout === undefined ? s.layouts : {...s.layouts,[cmd.pair]:Object.fromEntries(Object.entries(cmd.layout).filter(([,v])=>v))}
      const selections = {...s.selections}
      if (!selections[cmd.pair] && frame.outcome && cellFor(next, frame.outcome)) selections[cmd.pair] = frame.outcome
      return success({...s, comparison: s.area === 'use' ? cmd.pair : s.comparison, selections, layouts})
    }
    case 'browse': {
      if (!source.areas.has(cmd.area)) return failure('destination', s.area, 'area', 'This decision area is unavailable.', 'Choose an entry in All areas.')
      if (cmd.area === s.area) return success(s)
      const path = pathAt(s, cmd.area, source)
      return success({...s, area: cmd.area, paths: path.length ? {...s.paths, [cmd.area]: path} : s.paths})
    }
    case 'return': {
      const path = pathAt(s, s.area, source), step = path.at(-1)
      if (!step?.from.outcome) return failure('path', s.area, 'path', 'This area has no earlier decision on its route.', 'Choose a decision area from All areas.')
      const f = step.from, rules = {...s.rules}
      if (f.rule) rules[f.pair]=f.rule
      else delete rules[f.pair]
      return success({...s, ...(s.rules || f.rule ? {rules} : {}), area: f.area, comparison: f.area === 'use' ? f.pair : s.comparison,
        selections: {...s.selections, [f.pair]: step.from.outcome}, layouts: {...s.layouts, [f.pair]: f.layout},
        paths: {...s.paths, [f.area]: path.slice(0, -1)}})
    }
    case 'role':
      if (cmd.role !== 'business' && cmd.role !== 'engineering') return failure('role', s.area, 'role', 'This audience is unavailable.', 'Choose Business or Engineering.')
      return success(s.role === cmd.role ? s : {...s, role: cmd.role})
    case 'work': {
      const result = readWork(cmd.work, s.area)
      if (!result.ok) return result
      const w = result.value
      return success((s.work.rate === w.rate && s.work.pace === w.pace && s.work.monthly === w.monthly) ? s : {...s, work: w})
    }
  }
}
