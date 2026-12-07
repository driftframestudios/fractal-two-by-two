import {areas as authoredAreas, comparisons as authoredComparisons} from '../../study/copy.mjs'
import {failure, success, type Area, type Axis, type Catalog, type Edge, type Frame, type Intersection, type Layout, type Pair, type Result} from './types.ts'

export interface AuthoredArea {
  label: string; prompt: string; parent?: string; x: Axis; y: Axis
  cells: Readonly<Record<string, Readonly<Record<string, string>>>>
  choices: Readonly<Record<string, readonly [string, string, string?]>>
}
export interface CatalogSource {
  areas: Readonly<Record<string, AuthoredArea>>
  comparisons: Readonly<Record<string, AuthoredArea>>
  children: readonly string[]
}
export const catalogSource: CatalogSource = {
  areas: authoredAreas, comparisons: authoredComparisons, children: ['data.lookup', 'access.limit', 'eval.stage']
}
const validId = (s: unknown): s is string => typeof s === 'string' && /^[a-z][A-Za-z0-9-]{0,47}$/.test(s)
const has = (source: object, key: string) => Object.hasOwn(source, key)

export function loadCatalog(source: CatalogSource): Result<Catalog> {
  const areas = new Map<string, Area>(), pairs = new Map<string, Pair>(), axes = new Map<string, Axis>()
  const edges = new Map<string, Edge>(), parents = new Map<string, Edge>()
  const children = new Set(source.children)
  const bad = (area: string, field: string, message: string) => failure('catalog', area, field, message, 'Correct the named catalog entry and reload it.')
  for (const [id, area] of Object.entries(source.areas)) {
    if (!validId(id) || !area?.label) return bad(id, 'areas.' + id, 'Give the decision area a stable ID and a name.')
    areas.set(id, {id, label: area.label, primary: id === 'use' ? 'task' : id, parent: area.parent})
  }
  if (!areas.has('use') || !has(source.comparisons, 'task')) return bad('use', 'comparisons.task', 'The opening comparison is missing.')
  const definitions: [string, string, AuthoredArea][] = [
    ...Object.entries(source.comparisons).map(([id, a]): [string, string, AuthoredArea] => [id, 'use', a]),
    ...Object.entries(source.areas).filter(([id]) => id !== 'use').map(([id, a]): [string, string, AuthoredArea] => [id, id, a])
  ]
  for (const [id, area, data] of definitions) {
    if (!validId(id) || pairs.has(id)) return bad(area, 'pairs.' + id, 'Each comparison needs its own stable ID.')
    const field = 'pairs.' + id
    for (const axis of [data?.x, data?.y]) {
      if (!axis || !validId(axis.id) || !axis.label || !Array.isArray(axis.endpoints) || axis.endpoints.length !== 2 ||
        axis.endpoints.some(e => !Array.isArray(e) || !validId(e[0]) || !e[1]) || axis.endpoints[0]?.[0] === axis.endpoints[1]?.[0]) {
        return bad(area, field + '.axes', 'Give each dimension two distinct, named endpoints.')
      }
      const existing = axes.get(axis.id)
      if (existing && !axis.endpoints.every(([value]) => existing.endpoints.some(([other]) => other === value))) {
        return bad(area, field + '.' + axis.id, 'This dimension has different endpoint IDs elsewhere in the catalog.')
      }
      axes.set(axis.id, axis)
    }
    if (data.x.id === data.y.id) return bad(area, field, 'Select two distinct dimensions for this face.')
    const cells: Intersection[] = []
    const outcomes = new Set<string>()
    for (const [row] of data.y.endpoints) for (const [col] of data.x.endpoints) {
      const outcome = data.cells?.[row]?.[col]
      const record = outcome && data.choices && has(data.choices, outcome) ? data.choices[outcome] : undefined
      if (!validId(outcome) || !record?.[0] || !record[1] || outcomes.has(outcome)) {
        return failure('mapping', area, field + '.cells.' + row + '.' + col, 'This intersection needs a distinct recommendation.', 'Assign a named choice to these two endpoints.')
      }
      outcomes.add(outcome)
      let edge: string | undefined
      if (record[2] !== undefined) {
        edge = id + '.' + outcome
        if (!areas.has(record[2])) return failure('destination', area, field + '.choices.' + outcome, 'The destination “' + record[2] + '” is missing.', 'Choose an existing destination for this outcome.')
        edges.set(edge, {id: edge, area, pair: id, outcome, to: record[2], kind: children.has(edge) ? 'child' : 'related'})
      }
      cells.push({x:{dimension: data.x.id, value: col}, y:{dimension: data.y.id, value: row}, outcome: {id: outcome, title: record[0], reading: record[1], edge}})
    }
    if (Object.keys(data.choices).some(key => !outcomes.has(key))) return bad(area, field + '.choices', 'An authored outcome has no endpoint intersection.')
    pairs.set(id, {id, area, prompt: data.prompt, x: data.x, y: data.y, cells})
  }
  const childrenOf = new Map<string, string[]>()
  for (const id of children) {
    const edge = edges.get(id)
    if (!edge) return bad('use', 'children.' + id, 'This child edge does not exist.')
    childrenOf.set(edge.area, [...(childrenOf.get(edge.area) ?? []), edge.to])
    if (areas.get(edge.to)?.parent === edge.area) {
      if (parents.has(edge.to)) return bad(edge.to, 'parent', 'Identify one canonical entry for this child.')
      parents.set(edge.to, edge)
    }
  }
  const inPath = new Set<string>(), done = new Set<string>()
  const cycle = (area: string): boolean => {
    if (inPath.has(area)) return true
    if (done.has(area)) return false
    inPath.add(area)
    if (childrenOf.get(area)?.some(cycle)) return true
    inPath.delete(area); done.add(area)
    return false
  }
  for (const area of areas.values()) {
    if (cycle(area.id)) return failure('cycle', area.id, 'children', 'Following child edges from this area returns to an ancestor.', 'Remove the circular child edge or make it a related decision.')
    if (area.parent && !parents.has(area.id)) return bad(area.id, 'parent', 'This child has no canonical incoming edge from its parent.')
  }
  return success({version: 1, areas, pairs, axes, edges, parents})
}
const loaded = loadCatalog(catalogSource)
if (!loaded.ok) throw new Error(loaded.error.field + ' · ' + loaded.error.message)
export const catalog = loaded.value
export function cellFor(pair: Pair, outcome: string | undefined) {return pair.cells.find(c => c.outcome.id === outcome)}
export function flip(layout: Layout, axis: 'rows' | 'cols' | 'transpose'): Layout {
  const next = axis === 'transpose' ? {transpose: !layout.transpose, rows: layout.cols, cols: layout.rows} : {...layout, [axis]: !layout[axis]}
  return Object.fromEntries(Object.entries(next).filter(([, on]) => on))
}
export function projectFrame(frame: Frame, source: Catalog = catalog) {
  const pair = source.pairs.get(frame.pair)!
  const {layout} = frame
  const columns = layout.transpose ? pair.y : pair.x, rows = layout.transpose ? pair.x : pair.y
  const ordered = (axis: Axis, reverse?: boolean) => reverse ? [...axis.endpoints].reverse() : axis.endpoints
  const cells = ordered(rows, layout.rows).flatMap(([row], r) => ordered(columns, layout.cols).map(([col], c) => {
    const cell = pair.cells.find(tile => tile.x.value === (layout.transpose ? row : col) && tile.y.value === (layout.transpose ? col : row))!
    return {...cell, row: r + 1, column: c + 1}
  }))
  return {columns, rows, cells}
}
