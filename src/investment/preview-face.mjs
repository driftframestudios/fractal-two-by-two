import {areas} from '../../study/copy.mjs'
import {project} from '../../study/matrix.mjs'

// Read the proposed face using the live cube's projection. Animation only paints
// this result; the scenario store owns Apply, rebase and Undo.
export function previewFace(context,preview) {
  const target=preview.target
  if(target && areas[target.area]) {
    const view=project(areas[target.area],target.layout??{})
    const chosen=view.cells.find(c=>c.id===target.outcome)
    return {title:chosen?.title??areas[target.area].label,conditions:chosen?.conditions??'',
      cells:view.cells.map(c=>({selected:c.id===target.outcome,title:c.title})),target:true}
  }
  const rows=context.matrixRows??[]
  return {title:context.outcome||'Current decision face',conditions:context.conditions||'',
    cells:rows.map(c=>({selected:c.selected===true,title:c.outcome})),target:false}
}
