import React from 'react'
import {previewFace} from './preview-face.mjs'
import {number,paidHours,workUnits} from './model.mjs'

const colors=['#56d8c9','#2855f3','#f2c94c','#ff7a66']
const cubelets=Array.from({length:8},(_,i)=>({x:i&1,y:(i>>1)&1,z:(i>>2)&1})).sort((a,b)=>
  (a.x+a.y+a.z)-(b.x+b.y+b.z) || a.z-b.z || a.y-b.y)
const vertex=(x,y,z)=>[57+23*x-19*y,60+10*x+12*y-21*z]
const polygon=points=>points.map(p=>p.join(',')).join(' ')
function Cubelet({x,y,z,selected}) {
  const d=.98,corner=(dx,dy,dz)=>vertex(x+dx,y+dy,z+dz)
  const top=polygon([corner(0,0,d),corner(d,0,d),corner(d,d,d),corner(0,d,d)])
  const side=polygon([corner(d,0,d),corner(d,d,d),corner(d,d,0),corner(d,0,0)])
  const face=polygon([corner(0,d,d),corner(d,d,d),corner(d,d,0),corner(0,d,0)])
  const i=(1-z)*2+x,[cx,cy]=corner(d/2,d,d/2)
  return <g className="iw-cubelet" style={{'--iw-dx':((x-y)*11)+'px','--iw-dy':((1-z)*10-z*10)+'px','--iw-delay':((x+y+z)*38)+'ms'}}>
    <polygon points={top} fill="#d6e9e4"/><polygon points={side} fill="#7994a7"/><polygon points={face} fill={colors[i]}/>
    {selected && y===1 && <g stroke="none"><circle cx={cx} cy={cy} r="5" fill="#122c42"/><circle cx={cx} cy={cy} r="2" fill="#fffdf8"/></g>}
  </g>
}
export function PreviewCube({s}) {
  const p=s.preview;if(!p)return null
  const face=previewFace(s.context,p)
  return <figure className="iw-cube-preview" aria-label="Proposed cube configuration">
    <svg key={p.id+'-'+p.baseRevision} viewBox="2 4 114 107" aria-hidden="true" stroke="#19334a" strokeWidth="1.35" strokeLinejoin="round">
      {cubelets.map(({x,y,z})=><Cubelet key={x+'-'+y+'-'+z} x={x} y={y} z={z} selected={face.cells[(1-z)*2+x]?.selected}/>)}
    </svg><figcaption><small>Cube preview · {p.stale?'earlier revision':'not yet applied'}</small><strong>{face.title}</strong>
      <span>{face.conditions||'Select a cube cell to include its conditions.'}</span>
      <span>{face.target?'Proposed cube choice.':'The cube choice stays in place.'} {number(p.rack.pace)} {workUnits(p.investment).checked} per paid hour · {paidHours(p.receipt.human.totalHours)} a month.</span>
    </figcaption>
  </figure>
}
