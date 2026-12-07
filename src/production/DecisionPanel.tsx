import {useLayoutEffect,useRef} from 'react'
import {session} from './session'
export default function DecisionPanel() {
  const slot=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const {parking,editor}=session()
    slot.current!.append(editor)
    return ()=>{parking.append(editor)}
  },[])
  return <div ref={slot}/>
}
