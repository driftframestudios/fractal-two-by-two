import {applyRule, reflectCubeChoice} from './rule-commands.ts'
import {readLink, writeLink, MAX_FILE} from './bounds.ts'
import {acceptInvestment, initialWithOptions, jsonEqual, readScenario, writeScenario, type Admission, type ExportOptions, type StoreOptions} from './exchange.ts'
import {frameAt, readWork, reduceScenario} from './reducer.ts'
import {failure, success, type Command, type Recovery, type Result, type Scenario} from './types.ts'

export type Origin = 'external' | 'scene' | 'history' | 'import' | 'undo'
export interface DecisionChange {origin: Origin; label: string}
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
  startAgain(): Result<Scenario>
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
  function accept(s: Scenario, origin: Origin, label: string, addRevision: boolean): Result<Scenario> {
    if (s === state) {notice(); return success(state)}
    const next=addRevision ? {...s,revision: Math.max(sequence,state.revision)+1} : s
    if (writeScenario(next,options,{includeMemory:true}).length > MAX_FILE) {
      const r=failure('limit',state.area,'scenario','This decision is too large to reopen safely.','Use a shorter route or reduce the saved assumptions.'); notice(r.error); return r
    }
    if (origin !== 'history' && origin !== 'undo') {undo.push(state); if (undo.length>32) undo.shift()}
    if (origin === 'history') undo.length=0
    sequence=Math.max(sequence,next.revision); state=freeze(next); notice()
    for (const fn of listeners) fn(state,{origin,label})
    return success(state)
  }
  const api: DecisionStore = {
    getSnapshot: ()=>state,
    subscribe(fn) {listeners.add(fn); return ()=>{listeners.delete(fn)}},
    subscribeProblems(fn) {problems.add(fn); return ()=>{problems.delete(fn)}},
    getProblem: ()=>problem, canRecover: ()=>Boolean(recoverable),
    commit(commands,label='Change decision',origin='external') {
      let next=state
      for (const command of commands) {
        if (command.type==='rule') {
          const r=applyRule(next,command.rule)
          if (!r.ok) {notice(r.error);return r}
          next=r.value
        } else if (command.type === 'financials' || (command.type === 'work' && options.investment?.acceptRack)) {
          let values: {work: unknown; investment: unknown}
          try {
            values=command.type === 'financials' ? command : options.investment!.acceptRack!({work:next.work,investment:next.investment},command.work)
          } catch(e) {
            const r=failure('investment',next.area,'investment',e instanceof Error ? e.message : 'The work assumptions are invalid.','Correct the field and apply the change again.'); notice(r.error); return r
          }
          const work=readWork(values.work,next.area), investment=acceptInvestment(values.investment,options,next.area)
          if (!work.ok) {notice(work.error); return work}
          if (!investment.ok) {notice(investment.error); return investment}
          if (!jsonEqual(work.value,next.work) || !jsonEqual(investment.value,next.investment)) next={...next,work:work.value,investment:investment.value}
        } else {
          const r=reduceScenario(next,command)
          if (!r.ok) {notice(r.error); return r}
          next=command.type==='select' || command.type==='visit' ? reflectCubeChoice(r.value,frameAt(next).pair,command.outcome) : r.value
        }
      }
      return accept(next,origin,label,true)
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
    startAgain() {return accept(initialWithOptions(options),'import','Start a new decision',true)},
    keep() {notice()},
    report(p) {notice(p)}
  }
  return api
}
