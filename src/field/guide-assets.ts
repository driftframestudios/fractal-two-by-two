import {decodeReading} from './reading-contract.ts'
import {createHash} from 'node:crypto'
import type {Plugin} from 'vite'
import {scenarioIds} from '../../study/field-location.mjs'
import {scenarioReading} from '../../study/field-guide.mjs'

// The learning page and the on-demand readings share one authored catalog.
export function guideAssets():Plugin {
  const files=new Map<string,string>()
  const menu=Object.fromEntries(scenarioIds.map(id=>{
    const scenario=scenarioReading(id)
    const result=decodeReading(id,scenario)
    if ('field' in result) throw new Error(`Invalid Engineering guide reading at ${id}.${result.field}`)
    const body=JSON.stringify(result.reading)
    const hash=createHash('sha256').update(body).digest('hex').slice(0,16)
    const url='/assets/guide-'+id+'-'+hash+'.json'
    files.set(url,body)
    return [id,{area:scenario.area,action:scenario.action,url}]
  }))
  return {
    name:'engineering-scenarios',
    config:()=>({define:{__GUIDE_MENU__:JSON.stringify(menu)}}),
    generateBundle(){
      for(const [url,source] of files)this.emitFile({type:'asset',fileName:url.slice(1),source})
    },
    configureServer(server){
      server.middlewares.use((request,response,next)=>{
        const body=files.get(request.url??'')
        if(!body)return next()
        response.setHeader('Content-Type','application/json')
        response.end(body)
      })
    }
  }
}
