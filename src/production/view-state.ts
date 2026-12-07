import {workspace,type ViewRoute} from './view-url.ts'
let current=workspace(),receive:((r:ViewRoute,opener?:HTMLElement,replace?:boolean)=>void)|undefined
const subscribers=new Set<()=>void>()
export const currentView=()=>current
export function watchView(fn:()=>void){subscribers.add(fn);return ()=>{subscribers.delete(fn)}}
export function displayView(r:ViewRoute){current=r;for(const fn of subscribers)fn()}
export function onViewRequest(fn:(r:ViewRoute,opener?:HTMLElement,replace?:boolean)=>void){receive=fn}
export function requestView(r:ViewRoute,opener?:HTMLElement,replace=false){receive?.(r,opener,replace)}
