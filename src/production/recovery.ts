export const actions = {retry:'Try again',reopen:'Reopen view',close:'Close'} as const
export const requestDeadline = 12_000

type Operation = 'scene'|'navigation'|'tools'|'scenario'|'Status'|'Start'|'Load'|'Reset'|'Save'
type Stage = 'http'|'network'|'timeout'|'json'|'reading'|'response'|'render'|'import'|'manifest'|'release'|'stylesheet'

// Keep URLs, decision data and exception messages outside the inspection surface.
export function diagnose(operation:Operation, stage:Stage, status?:number) {
  try {
    console.debug('Adjustable 2×2', {operation,stage,...(status === undefined ? {} : {status})})
  } catch { /* Recovery still works when the console is disabled. */ }
}

// Dynamic imports have no abort signal. Ignore a late module once its caller has moved on.
export function untilAborted<T>(task:Promise<T>,signal:AbortSignal):Promise<T> {
  return new Promise((resolve,reject)=>{
    const abort=()=>reject(signal.reason)
    if(signal.aborted)abort()
    else signal.addEventListener('abort',abort,{once:true})
    task.then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort))
  })
}
