import {inputMessage} from '../investment/recovery.ts'
import {setupBudget} from '../investment/setup-budget.mjs'
import {isSetup,matchesSetup,setupTurns} from './setup.ts'
import {admitRule, mapRule, ruleForFrame} from './rules.ts'
import {admitScenarioRules} from './rule-commands.ts'
import {catalog, cellFor, projectFrame} from './catalog.ts'
import {boundedValue, parseBoundedJson, MAX_FILE} from './bounds.ts'
import {canonicalPath, firstScenario, frameAt, pathAt, readWork} from './reducer.ts'
import {defaultWork, failure, isRecord, MAX_PATH, success, type Frame, type Recovery, type JsonValue, type Layout, type Result, type Scenario, type Step, type Work} from './types.ts'

export interface InvestmentCodec {
  initial(): unknown; decode(value: unknown): unknown
  validatePair?(work: Work, investment: JsonValue): void
  acceptRack?(prior: {work: Work; investment: unknown}, next: Work): {work: Work; investment: unknown}
}
export interface StoreOptions {investment?: InvestmentCodec}
export interface ExportOptions {includeAssumptions?: boolean; includeMemory?: boolean; includeDerivedRule?: boolean}
export type Admission = Result<Scenario> & {recoverable?: Scenario}
const schema = 'adjustable-2x2/scenario'
const rateCard = {id:'review-usd', version:1}
const bad = (field: string, message: string, area = 'use') => failure('format', area, field, message, 'Open the original decision link or keep your current decision.')
export const jsonEqual = (a: unknown,b: unknown) => JSON.stringify(a) === JSON.stringify(b)
export function acceptInvestment(raw: unknown, opts: StoreOptions, area: string): Result<JsonValue> {
  if (!opts.investment) return failure('investment',area,'investment','The investment reader is unavailable.','Keep this decision open and try again when the workbench is ready.')
  try {return success(boundedValue(opts.investment.decode(boundedValue(raw))))}
  catch (e) {return failure('investment',area,'investment', inputMessage(e,'We couldn’t read the cost assumptions.'), 'Correct the assumptions or open the last accepted decision.')}
}
export function acceptFinancials(rawWork: unknown, rawInvestment: unknown, opts: StoreOptions, area: string): Result<{work: Work; investment: JsonValue}> {
  const work=readWork(rawWork,area)
  if (!work.ok) return work
  const investment=acceptInvestment(rawInvestment,opts,area)
  if (!investment.ok) return investment
  try {opts.investment?.validatePair?.(work.value,investment.value)}
  catch(e) {return failure('investment',area,'investment',inputMessage(e,'We couldn’t verify the workload and cost assumptions.'),'Correct the review assumptions and apply the complete decision again.')}
  return success({work:work.value,investment:investment.value})
}
export function fromRack(s:Scenario, raw:unknown, opts: StoreOptions): Result<{work:Work;investment:JsonValue}> {
  const w=readWork(raw,s.area)
  if (!w.ok) return w
  try {
    const merged=opts.investment!.acceptRack!({work:s.work,investment:s.investment},w.value)
    return acceptFinancials(merged.work,merged.investment,opts,s.area)
  } catch(e) {return failure('investment',s.area,'investment',inputMessage(e,'We couldn’t update the work assumptions.'),'Correct the review inputs and apply the change again.')}
}
export function initialWithOptions(opts: StoreOptions): Scenario {
  const s = firstScenario()
  if (!opts.investment) return s
  const r = acceptFinancials(s.work,opts.investment.initial(),opts,s.area)
  if (!r.ok) throw new Error(r.error.message)
  return {...s,...r.value}
}
function packFrame(f: Frame) {
  const pair = catalog.pairs.get(f.pair)!, cell = cellFor(pair, f.outcome)
  const order = projectFrame(f)
  const first = order.cells[0]!
  const left = order.columns.id === pair.x.id ? first.x : first.y
  const top = order.rows.id === pair.y.id ? first.y : first.x
  return {area:f.area, pair:f.pair, ...(f.rule ? {rule:f.rule}:{}),
    ...(Object.values(f.layout).some(Boolean) ? {order:[left.dimension,left.value,top.value]} : {}),
    ...(cell ? {choice:cell.outcome.id, at:[[cell.x.dimension,cell.x.value],[cell.y.dimension,cell.y.value]]} : {})
  }
}
const packPath = (path: Step[]) => path.map(s => ({edge:s.edge, from:packFrame(s.from)}))
export function writeScenario(s: Scenario, opts: StoreOptions = {}, out: ExportOptions = {}): string {
  const f=frameAt(s), path=pathAt(s)
  const generated=out.includeDerivedRule && !s.rules?.[f.pair] && ruleForFrame(f)
  const rules=generated ? {...s.rules,[f.pair]:generated} : s.rules
  const assumptions = out.includeAssumptions !== false && {
    rateCard, ...(!jsonEqual(s.work,defaultWork) ? {work:s.work} : {}),
    ...(s.investment !== undefined && !jsonEqual(s.investment,opts.investment?.initial()) ? {investment:s.investment} : {})
  }
  // A setup can include three independent comparisons. The active trail alone cannot reproduce them.
  const memory = (out.includeMemory || s.setup) && {
    comparison:s.comparison,
    faces:[...new Set([...Object.keys(s.selections),...Object.keys(s.layouts)])].map(pair => packFrame({
      area:catalog.pairs.get(pair)!.area,pair,layout:s.layouts[pair] ?? {},outcome:s.selections[pair]
    })),
    routes:Object.entries(s.paths).map(([area,trail]) => ({area, trail:packPath(trail)}))
  }
  return JSON.stringify({schema,version:1,catalog:catalog.version,revision:s.revision,face:packFrame(f),
    ...(s.setup?{setup:s.setup}:{}), ...(out.includeMemory && s.exampleFigures?{exampleFigures:true}:{}),
    ...(path.length ? {trail:packPath(path)} : {}), ...(s.role !== 'business' ? {role:s.role} : {}),
    ...(assumptions ? {assumptions} : {}), ...(rules && Object.keys(rules).length ? {rules} : {}), ...(memory ? {memory} : {})})
}
function unpackFrame(raw: unknown, incoming=false): Result<Frame> {
  if (!isRecord(raw) || typeof raw.area !== 'string' || typeof raw.pair !== 'string') return bad('face','The area or comparison is missing.')
  const pair = catalog.pairs.get(raw.pair)
  if (!pair || pair.area !== raw.area) return failure('pair',raw.area,'pair','The comparison “'+raw.pair+'” is unavailable in this area.','Choose an available comparison.')
  let layout: Layout = {}
  if (raw.order !== undefined) {
    if (!Array.isArray(raw.order) || raw.order.length !== 3) return bad('order','The axis order is incomplete.',raw.area)
    const [column,c,r] = raw.order
    const transposed = column === pair.y.id, x = transposed ? pair.y : pair.x, y = transposed ? pair.x : pair.y
    if (x.id !== column || !x.endpoints.some(([v])=>v===c) || !y.endpoints.some(([v])=>v===r)) return bad('order','One of the axis endpoints is unavailable.',raw.area)
    layout = {...(transposed ? {transpose:true} : {}), ...(x.endpoints[0]![0] !== c ? {cols:true}:{}), ...(y.endpoints[0]![0] !== r ? {rows:true}:{})}
  }
  const frame: Frame = {area:raw.area,pair:raw.pair,layout}
  if (raw.choice !== undefined || raw.at !== undefined) {
    const cell = typeof raw.choice === 'string' && cellFor(pair,raw.choice)
    if (!cell || !jsonEqual(raw.at, [[cell.x.dimension,cell.x.value],[cell.y.dimension,cell.y.value]])) return failure('outcome',raw.area,'choice','The choice “'+String(raw.choice).slice(0,64)+'” no longer matches these conditions.','Choose a square using the current endpoints.')
    frame.outcome = cell.outcome.id
  }
  if (raw.rule!==undefined) {
    const r=admitRule(raw.rule)
    if(!r.ok)return r
    const m=mapRule(r.value)
    if(!incoming || m.kind!=='tile' || m.pair!==frame.pair || m.outcome!==frame.outcome) return bad('trail.rule','A saved parent rule does not match its originating choice.',frame.area)
    frame.rule=r.value
  }
  return success(frame)
}
function unpackPath(raw: unknown, destination: string): Result<Step[]> {
  if (raw === undefined) return success([])
  if (!Array.isArray(raw) || raw.length > MAX_PATH) return failure('limit',destination,'trail','The incoming route is too long or incomplete.','Open a shorter route.')
  const steps: Step[] = []
  let to: string | undefined
  for (const item of raw) {
    if (!isRecord(item) || typeof item.edge !== 'string') return bad('trail','An incoming decision edge is missing.',destination)
    const edge = catalog.edges.get(item.edge), from = unpackFrame(item.from,true)
    if (!from.ok) return from
    const f = from.value
    if (!edge || edge.area !== f.area || edge.pair !== f.pair || edge.outcome !== f.outcome || (to && to !== f.area)) {
      return failure('path',destination,'trail','The edge “'+item.edge.slice(0,64)+'” does not connect the specified choices.','Keep your current decision or request the original route.')
    }
    steps.push({edge:edge.id,from:f}); to=edge.to
  }
  if (to !== undefined && to !== destination) return failure('path',destination,'trail','The incoming route ends at a different area.','Open a link whose route reaches this decision.')
  return success(steps)
}
function putFrame(s: Scenario, f: Frame) {
  s.layouts[f.pair] = f.layout
  if(f.outcome) s.selections[f.pair] = f.outcome
  else delete s.selections[f.pair]
}
function admit(raw: Record<string, unknown>, opts: StoreOptions): Result<Scenario> {
  const s = initialWithOptions(opts), face=unpackFrame(raw.face)
  if (!face.ok) return face
  const f = face.value
  if(raw.setup!==undefined){
    if(!isSetup(raw.setup) || raw.memory===undefined)return bad('setup','This setup needs a supported scenario, policy and technical topic.',f.area)
    s.setup=raw.setup
    s.selections={}
    if(raw.assumptions===undefined){
      const defaults=setupBudget(s.setup.example,s.setup.variant)
      const budget=acceptFinancials(defaults.work,defaults.investment,opts,f.area)
      if(!budget.ok)return budget
      Object.assign(s,budget.value)
      s.exampleFigures=true
    }else if(raw.exampleFigures===true)s.exampleFigures=true
  }
  const trail=unpackPath(raw.trail,f.area)
  if (!trail.ok) return trail
  if (raw.role !== undefined && raw.role !== 'business' && raw.role !== 'engineering') return bad('role','The saved audience is unavailable.',f.area)
  if (typeof raw.revision !== 'number' || !Number.isSafeInteger(raw.revision) || raw.revision < 0 || raw.revision >= Number.MAX_SAFE_INTEGER) return bad('revision','The saved revision is invalid.',f.area)
  s.role = raw.role === 'engineering' ? 'engineering' : 'business'; s.revision = raw.revision
  if (raw.memory !== undefined) {
    const m=raw.memory
    if (!isRecord(m) || typeof m.comparison !== 'string' || catalog.pairs.get(m.comparison)?.area !== 'use' ||
      !Array.isArray(m.faces) || m.faces.length > catalog.pairs.size || !Array.isArray(m.routes) || m.routes.length > catalog.areas.size) return bad('memory','The saved browsing context is invalid.',f.area)
    s.comparison=m.comparison
    for (const item of m.faces) {const result=unpackFrame(item); if (!result.ok) return result; putFrame(s,result.value)}
    for (const item of m.routes) {
      if (!isRecord(item) || typeof item.area !== 'string' || !catalog.areas.has(item.area)) return bad('memory.routes','A saved return area is unavailable.',f.area)
      const p=unpackPath(item.trail,item.area)
      if (!p.ok) return p
      s.paths[item.area]=p.value
    }
  }
  for (const step of trail.value) {
    if (step.from.area === 'use') s.comparison = step.from.pair
    if (raw.memory === undefined) putFrame(s,step.from)
  }
  s.area = f.area
  if (f.area === 'use') s.comparison = f.pair
  putFrame(s,f)
  // Keep an absent root path absent. A view-only Back compares the serialized decision.
  const route = trail.value.length ? trail.value : s.paths[f.area] ?? canonicalPath(s,f.area)
  if (route.length) s.paths[f.area] = route
  if (raw.assumptions !== undefined) {
    const a = raw.assumptions
    if (!isRecord(a) || !isRecord(a.rateCard) || a.rateCard.id !== rateCard.id || a.rateCard.version !== rateCard.version) return bad('assumptions.rateCard','These assumptions use an unavailable rate card.',f.area)
    if (a.investment !== undefined) {
      const financials=acceptFinancials(a.work===undefined?s.work:a.work,a.investment,opts,f.area)
      if(!financials.ok)return financials
      Object.assign(s,financials.value)
    } else if(a.work!==undefined && opts.investment?.acceptRack) {
      // Earlier links can carry only rack numbers. Reconstruct the matching incoming workload.
      const financials=fromRack(s,a.work,opts)
      if(!financials.ok)return financials
      Object.assign(s,financials.value)
    } else if (a.work !== undefined) {const w=readWork(a.work,f.area); if (!w.ok) return w; s.work=w.value}
  }
  if(!matchesSetup(s.setup,s.investment))return bad('setup','The decision and cost assumptions refer to different scenarios.',f.area)
  const result=admitScenarioRules(raw.rules,s)
  if(result.ok && s.setup && setupTurns(s.setup).some(t=>!result.value.selections[t.pair] && !result.value.rules?.[t.pair]))
    return bad('setup','This scenario is missing a decision. Reopen a complete link or file.',f.area)
  return result
}
export function readScenario(text: string, opts: StoreOptions = {}): Admission {
  const parsed = parseBoundedJson(text, MAX_FILE)
  if (!parsed.ok) return parsed
  const raw = parsed.value
  if (!isRecord(raw) || raw.schema !== schema || raw.version !== 1 || !Number.isSafeInteger(raw.catalog) || (raw.catalog as number) < 0) return bad('version','This is not a supported decision file.')
  if (raw.catalog === catalog.version) return admit(raw,opts)
  // Re-admit each recoverable part; never substitute an outcome for an obsolete ID.
  if ((raw.catalog as number) > catalog.version) return failure('version','use','catalog','This decision needs a newer catalog reader.','Keep your decision or open the link in the newer application.')
  const findings = new Map<string,Recovery>()
  function record(issue:Recovery) {
    findings.set(JSON.stringify([issue.code,issue.area,issue.field]),issue)
  }
  const candidate = {...raw}; delete candidate.memory
  let face=unpackFrame(candidate.face)
  if (!face.ok && isRecord(candidate.face)) {
    const keep={...candidate.face}
    // Work out which current conditions survive independently of the incoming route.
    for (const field of ['pair','order','choice']) {
      if (face.ok || face.error.field !== field) continue
      record(face.error)
      if (field==='pair' && typeof keep.area==='string' && catalog.areas.has(keep.area)) {
        keep.pair=catalog.areas.get(keep.area)!.primary; delete keep.order; delete keep.choice; delete keep.at
      } else if (field==='order') {delete keep.order}
      else if (field==='choice') {delete keep.choice;delete keep.at}
      candidate.face=keep; face=unpackFrame(keep)
    }
  }
  if (face.ok) {
    const route=unpackPath(candidate.trail,face.value.area)
    if (!route.ok) {record(route.error);delete candidate.trail}
  }
  let r=admit(candidate,opts)
  if (!r.ok && candidate.assumptions!==undefined && (r.error.field.startsWith('assumptions') || ['work','investment'].includes(r.error.code))) {
    record(r.error);delete candidate.assumptions;r=admit(candidate,opts)
  }
  if (!r.ok && r.error.field==='role') {record(r.error);delete candidate.role;r=admit(candidate,opts)}
  if (!r.ok && r.error.code==='rule' && isRecord(candidate.rules)) {
    const keep={...candidate.rules}
    for (const id of Object.keys(keep)) {
      if (r.ok || (r.error.field!=='rules.'+id && !r.error.field.startsWith('rules.'+id+'.'))) continue
      record(r.error);delete keep[id];candidate.rules=keep;r=admit(candidate,opts)
    }
  }
  if (!r.ok) record(r.error)
  const reasons = Array.from(findings.values(),issue=>{
    if (!issue.field.startsWith('rules.')) return issue.message
    const pair = issue.field.split('.')[1]
    const question = catalog.pairs.get(pair)?.prompt ?? 'Unavailable rule'
    return question+' · '+issue.message
  })
  const message='This link uses an earlier catalog. '+(reasons.join(' ') || 'Review the saved choice and its conditions before opening it.')
  return {...failure('version',r.ok ? r.value.area : 'use','catalog',message,'Open the recoverable decision or start again.'),...(r.ok ? {recoverable:r.value} : {})}
}
