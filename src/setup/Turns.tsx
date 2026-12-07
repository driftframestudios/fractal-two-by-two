import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import type {Axis} from '../decision/types'
import {showTurn,type Face} from './projection'
import type {Variant} from './preview'

const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const last={step:2,playing:false,animate:false}
const start=()=>quiet()||document.hidden?last:{step:0,playing:true,animate:true}

export function usePlayback(example:string,variant:Variant) {
  const [play,set]=useState(start),[reduced,prefer]=useState(quiet)
  const previous=useRef({example,variant})
  useLayoutEffect(()=>{
    if(previous.current.example!==example)set(start())
    else if(previous.current.variant!==variant)set({...last,animate:!quiet()})
    previous.current={example,variant}
  },[example,variant])
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const interrupt=()=>{
      prefer(media.matches)
      if(document.hidden||media.matches)set(s=>s.playing?last:{...s,animate:false})
    }
    media.addEventListener('change',interrupt)
    document.addEventListener('visibilitychange',interrupt)
    return ()=>{media.removeEventListener('change',interrupt);document.removeEventListener('visibilitychange',interrupt)}
  },[])
  useEffect(()=>{
    if(!play.playing)return
    const timer=setTimeout(()=>set(s=>s===play?{step:s.step+1,playing:s.step<1,animate:true}:s),1550)
    return ()=>clearTimeout(timer)
  },[play])
  const seek=(step:number)=>set({step,playing:false,animate:!reduced})
  const toggle=()=>reduced?seek((play.step+1)%3):set(play.playing?last:start())
  const finish=()=>set(last)
  return {...play,seek,toggle,finish,label:reduced?'Next turn':play.playing?'Skip turns':'Replay turns'}
}

function Edge({axis,selected,vertical=false}:{axis:Axis;selected:number;vertical?:boolean}) {
  const end=(i:number)=><span className={i===selected?'setup-end':undefined}>{axis.endpoints[i][1]}</span>
  return <div className={vertical?'setup-y':'setup-x'} aria-hidden="true">{end(0)}<strong>{axis.label}</strong>{end(1)}</div>
}
function Cube({face,animate,step}:{face:Face;animate:boolean;step:number}) {
  const hub=useRef<HTMLDivElement>(null),prior=useRef<Face>()
  useLayoutEffect(()=>{
    const stop=showTurn(hub.current!,prior.current,face,animate?(step===1?'X':'Y'):'')
    prior.current=face
    return stop
  },[face,animate,step])
  const row=Math.floor(face.index/2),column=face.index%2
  const axis=(a:Axis,n:number)=>a.label+' · '+a.endpoints[n][1]
  return <div className="setup-projection">
    <Edge axis={face.rows} selected={row} vertical/>
    <div className="setup-orbit" role="img" aria-label={[face.area,axis(face.columns,column),axis(face.rows,row),face.title].join('. ')}>
      <div className="setup-hub" ref={hub} aria-hidden="true"/>
    </div>
    <Edge axis={face.columns} selected={column}/>
  </div>
}

export function Turns({turns,play}:{turns:Face[];play:ReturnType<typeof usePlayback>}) {
  const face=turns[play.step]
  return <section className="setup-turns" aria-label="Decision path">
    <div className="setup-between"><h4>{face.area}</h4><small>Turn {play.step+1} of 3</small></div>
    <Cube face={face} step={play.step} animate={play.animate}/>
    <div className="setup-steps" role="group" aria-label="Inspect a turn">
      {turns.map((t,i)=><button type="button" key={i} data-turn={i} aria-pressed={i===play.step} onClick={()=>play.seek(i)}>
        <span>{i+1}</span>{t.title}
      </button>)}
    </div>
    <div className="setup-reason" aria-live="polite" aria-atomic="true" aria-busy={play.playing}>
      <strong>{face.title}</strong><p>{face.why}</p>
    </div>
  </section>
}
