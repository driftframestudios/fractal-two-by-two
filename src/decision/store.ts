import {setupBudget} from '../investment/setup-budget.mjs'
import {matchesSetup,setupFaces} from './setup.ts'
import {applyRule, reflectCubeChoice} from './rule-commands.ts'
import {readLink, writeLink, MAX_FILE} from './bounds.ts'
import {acceptFinancials, fromRack, initialWithOptions, jsonEqual, readScenario, writeScenario, type Admission, type ExportOptions, type StoreOptions} from './exchange.ts'
import {frameAt, reduceScenario} from './reducer.ts'
import {failure, success, type Command, type Recovery, type Result, type Scenario} from './types.ts'

export type Origin = 'external' | 'scene' | 'history' | 'import' | 'undo'
export interface DecisionChange {origin: Origin; label: string; inspection?: boolean}
export interface DecisionStore {
  getSnapshot(): Scenario
  subscribe(fn: (state: Scenario, event: DecisionChange) => void): () => void
  subscribeProblems(fn: (problem?: Recovery, recoverable?: boolean) => void): () => void
  getProblem(): Recovery | undefined
  canRecover(): boolean
  commit(commands: readonly Command[], label?: string, origin?: Origin): Result<Scenario>
  dispatch(command: Command, origin?: Origin): Result<Scenario>
  undo(): Result<Scenario>
  exportScenario(options?: ExportOptions): string
  shareHash(includeAssumptions?: boolean): Result<string>
  openScenario(text: string, origin?: Origin): Admission
  recover(): Result<Scenario>
  startAgain(origin?: Origin): Result<Scenario>
  keep(): void
  report(problem: Recovery): void
}
function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value); for (const c of Object.values(value)) freeze(c)
  }
  return value
}
export function createDecisionStore(options: StoreOptions = {}): DecisionStore {
  let state=freeze(initialWithOptions(options)), sequence=0, problem: Recovery | undefined, recoverable: Scenario | undefined
  const undo: Scenario[] = [], listeners = new Set<(s: Scenario,e: DecisionChange)=>void>(), problems=new Set<(p?: Recovery,r?: boolean)=>void>()
  function notice(p?: Recovery,r?: Scenario) {problem=p; recoverable=r; for (const fn of problems) fn(p,Boolean(r))}
  function accept(s: Scenario, origin: Origin, label: string, addRevision: boolean, inspection=false): Result<Scenario> {
    if (s === state) {notice(); return success(state)}
    const next=addRevision ? {...s,revision: Math.max(sequence,state.revision)+1} : s
    if (writeScenario(next,options,{includeMemory:true}).length > MAX_FILE) {
      const r=failure('limit',state.area,'scenario','This decision is too large to reopen safely.','Use a shorter route or reduce the saved assumptions.'); notice(r.error); return r
    }
    if (!inspection && origin !== 'history' && origin !== 'undo') {undo.push(state); if (undo.length>32) undo.shift()}
    if (origin === 'history') undo.length=0
    sequence=Math.max(sequence,next.revision); state=freeze(next); notice()
    for (const fn of listeners) fn(state,{origin,label,inspection})
    return success(state)
  }
  const api: DecisionStore = {
    getSnapshot: ()=>state,
    subscribe(fn) {listeners.add(fn); return ()=>{listeners.delete(fn)}},
    subscribeProblems(fn) {problems.add(fn); return ()=>{problems.delete(fn)}},
    getProblem: ()=>problem, canRecover: ()=>Boolean(recoverable),
    commit(commands,label='Change decision',origin='external') {
      let next=state
      for (const [index,command] of commands.entries()) {
        if (command.type==='apply-setup') {
          const faces=setupFaces(next,command.setup)
          if(!faces.ok)return faces
          try {
            const budget=setupBudget(command.setup.example,command.setup.variant,command.inputs)
            const result=acceptFinancials(budget.work,budget.investment,options,faces.value.area)
            if(!result.ok)return result
            next={...faces.value,...result.value}
          } catch {
            return failure('investment',state.area,'setup','Check the workload and pilot amounts.','Correct the highlighted values and try again.')
          }
        } else if (command.type==='reset-example') {
          if (index!==0) {const r=failure('format',state.area,'commands','A full example must start the change.','Apply the complete example from its preview.');notice(r.error);return r}
          next=initialWithOptions(options)
        } else if (command.type==='rule') {
          const r=applyRule(next,command.rule)
          if (!r.ok) {notice(r.error);return r}
          next=r.value
        } else if (command.type === 'financials' || (command.type === 'work' && options.investment?.acceptRack)) {
          const result=command.type==='financials' ? acceptFinancials(command.work,command.investment,options,next.area) : fromRack(next,command.work,options)
          if(!result.ok){notice(result.error);return result}
          const v=result.value
          if (!matchesSetup(next.setup,v.investment))return failure('investment',next.area,'setup','The costs belong to another scenario.','Reopen its preview before applying changes.')
          if (!jsonEqual(v.work,next.work) || !jsonEqual(v.investment,next.investment)) next={...next,...v,exampleFigures:undefined}
        } else {
          const r=reduceScenario(next,command)
          if (!r.ok) {notice(r.error); return r}
          next=command.type==='select' || command.type==='visit' ? reflectCubeChoice(r.value,frameAt(next).pair,command.outcome) : r.value
        }
      }
      // Looking through a setup’s turns updates the address while keeping the
      // complete pre-setup decision available to a single Undo.
      const inspection=!!state.setup && commands.every(c=>c.type==='browse' || (c.type==='replace' && !c.layout)) &&
        jsonEqual(state.selections,next.selections)
      return accept(next,origin,label,true,inspection)
    },
    dispatch(command,origin) {return api.commit([command],command.type,origin)},
    undo() {
      const last=undo.pop()
      if (!last) return failure('path',state.area,'undo','There is no earlier edit in this session.','Use browser Back or choose another square.')
      return accept(last,'undo','Undo decision change',false)
    },
    exportScenario(out) {return writeScenario(state,options,out)},
    shareHash(includeAssumptions=false) {return writeLink(writeScenario(state,options,{includeAssumptions}))},
    openScenario(text,origin='import') {
      if (typeof text !== 'string') {const r=failure('format',state.area,'scenario','A decision file or link is required.','Paste a link or open a saved JSON file.');notice(r.error);return r}
      if (text.length > MAX_FILE) {const r=failure('limit',state.area,'scenario','This decision exceeds the import size limit.','Open a smaller scenario file.');notice(r.error);return r}
      const trimmed = text.trim()
      const decoded = trimmed.startsWith('{') || trimmed.startsWith('[') ? success(trimmed) : readLink(trimmed)
      if (!decoded.ok) {notice(decoded.error); return decoded}
      const candidate=readScenario(decoded.value,options)
      if (!candidate.ok) {notice(candidate.error,candidate.recoverable); return candidate}
      return accept(candidate.value,origin,'Open decision',false)
    },
    recover() {
      if (!recoverable) return failure('version',state.area,'catalog','No recoverable choice is available.','Keep this decision or start again.')
      return accept(recoverable,'import','Open recovered decision',true)
    },
    startAgain(origin='import') {return accept(initialWithOptions(options),origin,'Start a new decision',origin!=='history')},
    keep() {notice()},
    report(p) {notice(p)}
  }
  return api
}
