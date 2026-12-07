import {MAX_FILE} from './bounds.ts'
import {catalog, cellFor, projectFrame} from './catalog.ts'
import {downloadText} from './file.ts'
import {frameAt} from './reducer.ts'
import {acceptedRule, admitRule, dimensionsOf, evaluateRule, formatRule, mapRule, ruleAxes, RULE_DEPTH, RULE_NODES, type Rule} from './rules.ts'
import type {DecisionStore} from './store.ts'
import type {Frame} from './types.ts'

type Draft={tree:Rule;facts:Record<string,string|null>;dirty:boolean;title:string;error?:string}
const empty=():Rule=>({kind:'and',children:[]})
const approval=():Rule=>({kind:'is',dimension:'approval',value:'granted'})
const body=`<p data-rule-saved></p><p>Each condition uses a named value. An AND group requires every condition. An OR group requires at least one. NOT reverses a condition.</p>
  <p data-rule-source></p><div class="rule-tree" data-rule-tree></div>
  <div class="decision-actions"><button type="button" data-rule-alternative>Add approval alternative</button>
  <button type="button" data-rule-negate>Negate the whole rule</button></div>
  <p data-rule-expression></p><p data-rule-mapping></p>
  <details data-rule-inputs><summary>Try inputs</summary>
    <p>Try a case here without changing the decision. Leave a value unknown when the team still needs evidence.</p><div data-rule-facts></div></details>
  <p data-rule-result role="status"></p>
  <div class="decision-actions"><button type="button" data-rule-apply>Apply rule</button>
    <button type="button" data-rule-preview aria-expanded="false">Preview on the cube</button><button type="button" data-rule-discard>Discard rule edits</button></div>
  <section data-rule-grid hidden aria-label="Cube preview"></section><button type="button" data-show-working hidden>Show working cube</button>
  <p data-rule-error role="alert"></p>
  <div class="decision-actions"><button type="button" data-rule-save>Export accepted rule</button></div>
  <label>Reopen a rule file <input type="file" accept=".json,application/json" data-rule-file></label>
  <p>Rule files preserve the grouping, face and return route. Test inputs and unfinished edits stay here.</p><p data-rule-status role="status"></p>`
export function mountRuleEditor(host:HTMLElement,store:DecisionStore) {
  host.innerHTML=body
  const doc=host.ownerDocument, get=<T extends HTMLElement=HTMLElement>(s:string)=>host.querySelector<T>(s)!
  const drafts=new Map<string,Draft>()
  let preview=false, marked:HTMLElement|undefined
  function unmark(){marked?.removeAttribute('data-rule-preview-choice');marked=undefined}
  const make=<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;return e}
  function context() {
    const s=store.getSnapshot(),f=frameAt(s),current=acceptedRule(s,f),signature=f.pair+'|'+JSON.stringify(current ?? null)
    let draft=drafts.get(signature)
    if(!draft) {
      const cell=cellFor(catalog.pairs.get(f.pair)!,f.outcome)
      draft={tree:current ? structuredClone(current) : empty(),facts:cell ? {[cell.x.dimension]:cell.x.value,[cell.y.dimension]:cell.y.value} : {},dirty:false,title:cell?.outcome.title ?? 'the accepted decision'}
      if(drafts.size>=32)drafts.delete(drafts.keys().next().value!)
      drafts.set(signature,draft)
    }
    return {s,f,current,signature,draft}
  }
  function replaceAt(tree:Rule,path:number[],change:(r:Rule)=>Rule):Rule {
    if(!path.length)return change(tree)
    const [i,...rest]=path
    if(tree.kind==='not')return {...tree,child:replaceAt(tree.child,rest,change)}
    if(tree.kind==='and' || tree.kind==='or')return {...tree,children:tree.children.map((r,j)=>j===i ? replaceAt(r,rest,change):r)}
    return tree
  }
  function change(path:number[],fn:(node:Rule)=>Rule) {
    const {draft}=context(), next=replaceAt(draft.tree,path,fn)
    // An empty group is an editable draft. Size limits still protect the DOM while it is unfinished.
    const todo=[{n:next,d:1}];let count=0
    while(todo.length) {
      const {n,d}=todo.pop()!
      if(++count>RULE_NODES || d>RULE_DEPTH) {draft.error='This rule has reached its limit. Remove a condition or shorten the nesting.';render();return}
      if(n.kind==='not')todo.push({n:n.child,d:d+1})
      if(n.kind==='and' || n.kind==='or')for(const c of n.children)todo.push({n:c,d:d+1})
    }
    draft.tree=next;draft.dirty=true;delete draft.error;get('[data-rule-status]').textContent='';render()
  }
  function button(label:string,key:string,fn:()=>void) {
    const b=make('button',label);b.type='button';b.dataset.focus=key;b.addEventListener('click',fn);return b
  }
  function select(label:string,key:string,choices:readonly (readonly [string,string])[],value:string,set:(v:string)=>void) {
    const l=make('label',label),s=make('select');s.dataset.focus=key
    for(const [id,text] of choices){const opt=make('option',text);opt.value=id;s.append(opt)}s.value=value
    s.addEventListener('change',()=>set(s.value));l.append(s);return l
  }
  function firstCondition(f:Frame):Rule {
    const pair=catalog.pairs.get(f.pair)!
    return {kind:'is',dimension:pair.x.id,value:pair.x.endpoints[0]![0]}
  }
  function treeNode(n:Rule,path:number[],f:Frame,index=0):HTMLElement {
    const key=path.length?path.join('-'):'root',box=make('fieldset'),tools=make('div')
    tools.className='decision-actions'
    box.dataset.node=key
    const legend=n.kind==='is' ? 'Condition' : n.kind==='not' ? 'Negated condition (NOT)' : n.kind==='and' ? 'All conditions (AND)' : 'Any condition (OR)'
    box.append(make('legend',(path.length?String(index+1)+'. ':'')+legend))
    if(n.kind==='is') {
      const axis=ruleAxes.get(n.dimension)!
      box.append(select('Condition',key+'-dimension',[...ruleAxes].map(([id,a])=>[id,a.label]),axis.id,id=>change(path,()=>({kind:'is',dimension:id,value:ruleAxes.get(id)!.endpoints[0]![0]}))))
      box.append(select('Value',key+'-value',axis.endpoints,n.value,value=>change(path,()=>({...n,value}))))
    } else if(n.kind==='not') {
      box.append(treeNode(n.child,[...path,0],f))
      tools.append(button('Remove NOT',key+'-unnot',()=>change(path,()=>n.child)))
    } else {
      box.append(select('Group matches',key+'-operator',[['and','All conditions (AND)'],['or','Any condition (OR)']],n.kind,id=>change(path,()=>({...n,kind:id==='and'?'and':'or'}))))
      n.children.forEach((c,i)=>box.append(treeNode(c,[...path,i],f,i)))
      tools.append(button('Add condition',key+'-add',()=>change(path,()=>({...n,children:[...n.children,firstCondition(f)]}))),
        button('Add nested group',key+'-group',()=>change(path,()=>({...n,children:[...n.children,{kind:'and',children:[firstCondition(f)]}]}))))
    }
    if(n.kind!=='not')tools.append(button('Negate this '+(n.kind==='is'?'condition':'group'),key+'-not',()=>change(path,node=>({kind:'not',child:node}))))
    if(path.length)tools.append(button('Remove this '+(n.kind==='is'?'condition':'group'),key+'-remove',()=>{
      const parent=path.slice(0,-1),at=path.at(-1)
      change(parent,p=>p.kind==='and' || p.kind==='or' ? {...p,children:p.children.filter((_,i)=>i!==at)} : empty())
    }))
    else if(n.kind==='is' || n.kind==='not')tools.append(button('Add another condition',key+'-and',()=>change([],r=>({kind:'and',children:[r,firstCondition(f)]}))))
    box.append(tools);return box
  }
  function previewGrid(f:Frame,tree:Rule) {
    unmark()
    const place=get('[data-rule-grid]');place.hidden=!preview;get('[data-show-working]').hidden=!preview
    get('[data-rule-preview]').setAttribute('aria-expanded',String(preview))
    if(!preview)return
    const m=mapRule(tree), state=store.getSnapshot()
    if(m.kind==='tile' && f.area===m.area && f.pair===m.pair) {
      marked=[...doc.querySelectorAll<HTMLElement>('#decision-stage .rig [data-square]')].find(e=>e.dataset.square===m.outcome)
      marked?.setAttribute('data-rule-preview-choice','')
    }
    const target=m.kind==='tile' ? {area:m.area,pair:m.pair,outcome:m.outcome,layout:state.layouts[m.pair]??{}} : f
    const view=projectFrame(target),table=make('table'),head=make('thead'),rh=make('tr')
    const ordered=(axis:typeof view.rows,reverse?:boolean)=> reverse ? [...axis.endpoints].reverse():axis.endpoints
    table.append(make('caption',m.kind==='tile' ? 'Cube preview · '+m.title : 'Cube preview · no single square'))
    const corner=make('th',view.rows.label+' ↓');corner.scope='col';rh.append(corner)
    for(const [,label] of ordered(view.columns,target.layout.cols)){const h=make('th',view.columns.label+' · '+label);h.scope='col';rh.append(h)}
    head.append(rh);table.append(head);const tbody=make('tbody')
    ordered(view.rows,target.layout.rows).forEach(([,label],i)=>{
      const row=make('tr'),h=make('th',label);h.scope='row';row.append(h)
      for(const c of view.cells.filter(c=>c.row===i+1)){const cell=make('td');if(m.kind==='tile' && c.outcome.id===m.outcome)cell.append(make('strong',c.outcome.title+' · matches'));else cell.textContent=c.outcome.title;row.append(cell)}
      tbody.append(row)
    });table.append(tbody);place.replaceChildren(table)
  }
  function render() {
    const active=doc.activeElement as HTMLElement|null, restore=active && host.contains(active) ? active.dataset.focus:undefined
    const {f,current,draft}=context(),checked=admitRule(draft.tree)
    get('[data-rule-saved]').textContent=current ? 'Accepted rule · '+formatRule(current) : 'No rule is accepted for this comparison yet.'
    get('[data-rule-source]').textContent=draft.dirty ? 'Unapplied changes for '+draft.title+'. Apply to change the decision.' : 'Editing '+draft.title+'.'
    get('[data-rule-tree]').replaceChildren(treeNode(draft.tree,[],f))
    get('[data-rule-error]').textContent=draft.error??''
    get<HTMLButtonElement>('[data-rule-save]').disabled=!current
    get<HTMLButtonElement>('[data-rule-discard]').disabled=!draft.dirty
    if(checked.ok) {
      const tree=checked.value,dims=dimensionsOf(tree),m=mapRule(tree)
      get('[data-rule-expression]').textContent='Rule expression · '+formatRule(tree)
      get('[data-rule-mapping]').textContent=m.kind==='tile' ? 'This rule selects '+m.title+' in '+catalog.areas.get(m.area)!.label+'.' : m.explanation
      get('[data-rule-facts]').replaceChildren(...dims.map(id=>{
        const a=ruleAxes.get(id)!
        return select('Test '+a.label,'fact-'+id,[['','Unknown'],...a.endpoints],draft.facts[id]??'',v=>{draft.facts[id]=v||null;render()})
      }))
      const result=evaluateRule(tree,draft.facts), missing=dims.filter(id=>!draft.facts[id]).map(id=>ruleAxes.get(id)!.label)
      get('[data-rule-result]').textContent=result.truth==='unknown' ? 'Result unknown. Supply '+result.missing.map(id=>ruleAxes.get(id)!.label).join(', ')+' to decide this case.' :
        (result.truth==='true' ? 'This case matches.' : 'This case does not match.')+(missing.length ? ' Unknown inputs do not change this result ('+missing.join(', ')+').' : '')
      previewGrid(f,tree)
    } else {
      get('[data-rule-expression]').textContent=checked.error.message
      get('[data-rule-mapping]').textContent='The accepted decision remains available while you edit.'
      get('[data-rule-facts]').replaceChildren();get('[data-rule-result]').textContent='Add the missing condition to test this draft.'
      unmark();get('[data-rule-grid]').hidden=true;get('[data-show-working]').hidden=true
    }
    if(restore && doc.activeElement!==active) {
      const target=[...host.querySelectorAll<HTMLElement>('[data-focus]')].find(e=>e.dataset.focus===restore)
      const destination=target??get('[data-rule-apply]');destination.focus({preventScroll:true})
    }
  }
  get('[data-rule-alternative]').addEventListener('click',()=>change([],n=>({kind:'or',children:[n,approval()]})))
  get('[data-rule-negate]').addEventListener('click',()=>change([],n=>n.kind==='not'?n.child:{kind:'not',child:n}))
  get('[data-show-working]').addEventListener('click',()=>{
    const cube=marked || doc.querySelector<HTMLElement>('#decision-stage .rig')
    if(!cube)return
    if(!marked)cube.tabIndex=-1
    cube.focus({preventScroll:true});cube.scrollIntoView({block:'center',inline:'nearest'})
  })
  get('[data-rule-preview]').addEventListener('click',()=>{preview=!preview;render()})
  get('[data-rule-discard]').addEventListener('click',()=>{drafts.delete(context().signature);render();get('[data-rule-status]').textContent='The accepted rule is ready to edit.'})
  get('[data-rule-apply]').addEventListener('click',()=>{
    const {draft,signature}=context(),r=admitRule(draft.tree)
    if(!r.ok){draft.error=r.error.message;render();return}
    const facts={...draft.facts}
    const result=store.dispatch({type:'rule',rule:r.value})
    if(!result.ok){draft.error=result.error.message;render();return}
    drafts.delete(signature);const accepted=context().draft;accepted.dirty=false;accepted.facts=facts
    render();get('[data-rule-status]').textContent='Rule applied to the decision.'
  })
  get('[data-rule-save]').addEventListener('click',()=>downloadText(store.exportScenario({includeAssumptions:false,includeDerivedRule:true}),'adjustable-rule.json',doc))
  const file=get<HTMLInputElement>('[data-rule-file]')
  file.addEventListener('change',async()=>{
    const chosen=file.files?.[0];file.value='';if(!chosen)return
    if(chosen.size>MAX_FILE){get('[data-rule-error]').textContent='This file is too large. Open a bounded decision or rule export.';return}
    try {
      const r=store.openScenario(await chosen.text())
      if(r.ok){drafts.delete(context().signature);render();get('[data-rule-status]').textContent='Accepted rule reopened.'}
      else get('[data-rule-error]').textContent=r.error.message+' '+r.error.next
    } catch {get('[data-rule-error]').textContent='This file could not be read. Select the original rule file again.'}
  })
  const stop=store.subscribe(render);render()
  return ()=>{stop();unmark();host.replaceChildren()}
}
