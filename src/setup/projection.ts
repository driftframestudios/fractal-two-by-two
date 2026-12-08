import {catalog,catalogSource,projectFrame} from '../decision/catalog'
import {symbolIcon} from '../../study/face-symbols.mjs'
import {activityKey} from '../../study/methods.mjs'
import {swatches} from '../../study/copy.mjs'
import type {SetupTurn} from '../../study/engineering/setups.mjs'

export function turnFace(turn:SetupTurn) {
  const pair=catalog.pairs.get(turn.pair)!
  const {columns,rows,cells}=projectFrame({area:pair.area,pair:turn.pair,layout:{}})
  const entries=catalogSource.comparisons[turn.pair]??catalogSource.areas[turn.pair]
  const order=Object.keys(entries.choices),colors=cells.map(c=>swatches[order.indexOf(c.outcome.id)])
  const index=cells.findIndex(cell=>cell.outcome.id===turn.outcome)
  return {area:catalog.areas.get(pair.area)!.label,columns,rows,index,colors,why:turn.why,
    signs:cells.map(cell=>activityKey(entries,cell.outcome.id)),
    title:cells[index].outcome.title,tiles:cells.map(cell=>cell.outcome.title)}
}
export type Face=ReturnType<typeof turnFace>
type Point=[number,number,number]
type Axis='X'|'Y'|''
const yaw=-19*Math.PI/180,pitch=-13*Math.PI/180
const normals:[Point,Point,Point][]=[
  [[0,0,1],[1,0,0],[0,1,0]],[[1,0,0],[0,0,-1],[0,1,0]],[[0,-1,0],[1,0,0],[0,0,1]],
  [[0,0,-1],[-1,0,0],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]]
]
const turnMs=485,staggerMs=105

function camera(axis:Axis,progress:number) {
  const angle=-progress*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle)
  return ([x,y,z]:Point):Point=>{
    if(axis==='X')[y,z]=[y*c-z*s,y*s+z*c]
    if(axis==='Y')[x,z]=[x*c+z*s,z*c-x*s]
    const u=x*Math.cos(yaw)+z*Math.sin(yaw),w=z*Math.cos(yaw)-x*Math.sin(yaw)
    return [u,y*Math.cos(pitch)-w*Math.sin(pitch),w*Math.cos(pitch)+y*Math.sin(pitch)]
  }
}

// Project each plane from its two in-plane vectors. This keeps WebKit from
// flattening the back row over the labels during an independent slice turn.
function planes(host:HTMLElement,from:Face,to:Face,axis:Axis) {
  const surfaces:{u:Point;v:Point;normal:Point;center:Point;panel:HTMLElement;slice:number}[]=[]
  const fragment=document.createDocumentFragment()
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const row=y<0?0:1,col=x<0?0:1
    for(const [i,[normal,u,v]] of normals.entries()){
      const outside=x*normal[0]+y*normal[1]+z*normal[2]>0
      if(!outside&&!(axis==='Y'&&normal[1]||axis==='X'&&normal[0]))continue
      const incoming=outside&&(axis==='Y'&&i===1||axis==='X'&&i===2)
      const face=i===0?from:incoming?to:null
      const side=row*2+Number(incoming?z<0:z>0),top=Number(incoming?z>0:z<0)*2+col
      const tile=i===1?side:i===2?top:2*row+col
      const panel=document.createElement('span')
      panel.className='setup-plane'+(face?face.index===tile?' setup-mark':'':' setup-shade')
      if(face){
        panel.innerHTML=symbolIcon('outcome-'+face.signs[tile])
        panel.append(face.tiles[tile])
      }
      const color=(face??to).colors[tile]
      panel.style.setProperty('--tile','var(--'+(outside?color:'on-light')+')')
      panel.style.setProperty('--shade',i===2?'69%':'51%')
      panel.style.setProperty('--letter',color==='cobalt'?'var(--on-dark)':'var(--on-light)')
      const center:Point=[x/2+.4935*normal[0],y/2+.4935*normal[1],z/2+.4935*normal[2]]
      fragment.append(panel)
      surfaces.push({u,v,normal,center,panel,slice:axis==='X'?1-col:row})
    }
  }
  host.replaceChildren(fragment)
  return (elapsed:number)=>{
    const views=[0,staggerMs].map(delay=>{
      const t=Math.min(1,Math.max(0,(elapsed-delay)/turnMs))
      const part=t<.78?1.032*(1-Math.cos(Math.PI*t/.78))/2:1+.016*(1+Math.cos(Math.PI*(t-.78)/.22))
      return camera(axis,part)
    })
    for(const {u,v,normal,center,panel,slice} of surfaces){
      const project=views[slice]
      panel.hidden=project(normal)[2]<=.001
      if(panel.hidden)continue
      const [x,y,z]=project(center),[xx,xy]=project(u),[yx,yy]=project(v)
      panel.style.transform='translate(calc(var(--piece) * '+x+'),calc(var(--piece) * '+y+')) matrix('+[xx,xy,yx,yy,0,0].join(',')+')'
      panel.style.zIndex=String(Math.round(1000+z*500))
    }
  }
}

export function showTurn(host:HTMLElement,from:Face|undefined,to:Face,axis:Axis) {
  const settle=()=>planes(host,to,to,'')(0)
  if(!from||!axis){settle();return}
  const draw=planes(host,from,to,axis),start=performance.now()
  let frame:number
  function update(now:number) {
    if(now-start>=turnMs+staggerMs){settle();return}
    draw(now-start)
    frame=requestAnimationFrame(update)
  }
  update(start)
  return ()=>cancelAnimationFrame(frame)
}
