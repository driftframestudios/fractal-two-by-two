import {catalog, cellFor} from './catalog.ts'
import {failure, isRecord, success, type Axis, type Catalog, type Frame, type Result, type Scenario} from './types.ts'

export interface Predicate {kind: 'is'; dimension: string; value: string}
export interface Group {kind: 'and' | 'or'; children: Rule[]}
export interface Negation {kind: 'not'; child: Rule}
export type Rule = Predicate | Group | Negation
export type Facts = Readonly<Record<string, string | undefined | null>>
export type Truth = 'true' | 'false' | 'unknown'
export interface Evaluation {truth: Truth; missing: string[]}
export const RULE_NODES=64, RULE_DEPTH=8
const approval: Axis={id:'approval',label:'Approval status',endpoints:[['granted','Granted'],['pending','Pending']]}
export const ruleAxes = new Map([...catalog.axes,[approval.id,approval] as const])
const problem = (message:string,field='rule')=>failure('rule','use',field,message,'Correct the highlighted condition and apply the rule again.')
const exact=(raw:Record<string,unknown>,keys:string[])=>Object.keys(raw).length===keys.length && keys.every(k=>Object.hasOwn(raw,k))
export function admitRule(raw: unknown): Result<Rule> {
  // Admit shape and work bounds iteratively, before formatting, evaluating or rendering nested controls.
  const stack=[{value:raw,depth:1,field:'rule'}], seen=new Set<object>()
  while(stack.length) {
    const {value,depth,field}=stack.pop()!
    if (depth>RULE_DEPTH || seen.size>=RULE_NODES) return problem('This rule is too large to edit here. Shorten it or remove a level of grouping.',field)
    if (!isRecord(value) || seen.has(value)) return problem('This part of the rule needs a valid condition or group.',field)
    seen.add(value)
    if (value.kind==='is') {
      if (!exact(value,['kind','dimension','value']) || typeof value.dimension!=='string' || !ruleAxes.get(value.dimension)?.endpoints.some(([v])=>v===value.value)) return problem('Choose a named dimension and one of its available values.',field)
    } else if(value.kind==='not') {
      if(!exact(value,['kind','child']))return problem('NOT needs exactly one condition or group.',field)
      stack.push({value:value.child,depth:depth+1,field:field+'.child'})
    } else if(value.kind==='and' || value.kind==='or') {
      if(!exact(value,['kind','children']) || !Array.isArray(value.children) || !value.children.length) return problem('Add a condition to the empty group or remove the group.',field)
      if(value.children.length+seen.size+stack.length>RULE_NODES)return problem('This group exceeds the rule size limit.',field)
      for(let i=value.children.length-1;i>=0;i--)stack.push({value:value.children[i],depth:depth+1,field:field+'.'+i})
    } else return problem('Choose a condition, AND, OR or NOT.',field)
  }
  return success(structuredClone(raw) as Rule)
}
interface Visitor<T> {predicate(n:Predicate):T; not(value:T):T; group(kind:'and'|'or',values:T[]):T}
export function visitRule<T>(n:Rule,visitor:Visitor<T>):T {
  if(n.kind==='is')return visitor.predicate(n)
  if(n.kind==='not')return visitor.not(visitRule(n.child,visitor))
  return visitor.group(n.kind,n.children.map(child=>visitRule(child,visitor)))
}
export function formatRule(n:Rule):string {
  return visitRule(n,{
    predicate:p=>{const a=ruleAxes.get(p.dimension)!;return a.label+' = '+a.endpoints.find(([v])=>v===p.value)![1]},
    not:child=>'NOT ('+child+')',
    group:(k,children)=>'('+children.join(k==='and' ? ' AND ' : ' OR ')+')'
  })
}
export function dimensionsOf(n:Rule):string[] {
  return [...new Set(visitRule<string[]>(n,{predicate:p=>[p.dimension],not:children=>children,group:(_,children)=>children.flat()}))]
}
export function evaluateRule(n:Rule, facts:Facts):Evaluation {
  if(n.kind==='is') {
    const value=facts[n.dimension], axis=ruleAxes.get(n.dimension)!
    if(!axis.endpoints.some(([v])=>v===value))return {truth:'unknown',missing:[n.dimension]}
    return {truth:value===n.value?'true':'false',missing:[]}
  }
  if(n.kind==='not') {
    const r=evaluateRule(n.child,facts)
    return r.truth==='unknown' ? r : {truth:r.truth==='true'?'false':'true',missing:[]}
  }
  const decisive=n.kind==='and' ? 'false':'true', missing=new Set<string>()
  for(const child of n.children) {
    const r=evaluateRule(child,facts)
    if(r.truth===decisive)return {truth:decisive,missing:[]}
    for(const id of r.missing)missing.add(id)
  }
  return missing.size ? {truth:'unknown',missing:[...missing]} : {truth:n.kind==='and'?'true':'false',missing:[]}
}
export function ruleForFrame(f:Frame, source:Catalog=catalog):Rule|undefined {
  const pair=source.pairs.get(f.pair), c=pair && cellFor(pair,f.outcome)
  return c && {kind:'and',children:[{kind:'is',...c.x},{kind:'is',...c.y}]}
}
export function acceptedRule(s:Scenario,f:Frame):Rule|undefined {return s.rules?.[f.pair] ?? ruleForFrame(f)}
export type Mapping = {kind:'tile';area:string;pair:string;outcome:string;title:string} | {kind:'composite';explanation:string}
export function mapRule(n:Rule, source:Catalog=catalog):Mapping {
  const dimensions=dimensionsOf(n)
  if(dimensions.includes('approval')) return {kind:'composite',explanation:'Approval status is an additional condition. A single square would leave it out.'}
  if(dimensions.length!==2)return {kind:'composite',explanation:dimensions.length<2 ? 'This rule leaves one or more cube dimensions open. Several choices can share that condition.' : 'This rule uses more than two dimensions. A square can show only two.'}
  const matches:Extract<Mapping,{kind:'tile'}>[]=[]
  let authored=false
  for(const pair of source.pairs.values()) {
    if(!dimensions.includes(pair.x.id) || !dimensions.includes(pair.y.id))continue
    authored=true
    for(const c of pair.cells) {
      if(evaluateRule(n,{[c.x.dimension]:c.x.value,[c.y.dimension]:c.y.value}).truth==='true') {
        matches.push({kind:'tile',area:pair.area,pair:pair.id,outcome:c.outcome.id,title:c.outcome.title})
      }
    }
  }
  if(matches.length===1)return matches[0]!
  return {kind:'composite',explanation: !authored ? 'These two dimensions do not share an authored face.' : matches.length ? 'This expression describes several squares. Keep the full rule to preserve those alternatives.' : 'No authored square meets all of these conditions. The full rule remains editable.'}
}

// Reports use the accepted tree and facts tied to the selected cube choice. Local test inputs stay in the editor.
export function describeAcceptedRule(s:Scenario, testFacts?:Facts) {
  const pair=s.area==='use'?s.comparison:catalog.areas.get(s.area)!.primary
  const f:Frame={area:s.area,pair,layout:s.layouts[pair]??{},outcome:s.selections[pair]}
  const tree=acceptedRule(s,f)
  if(!tree)return {kind:'empty' as const,expression:'',explanation:'There is no accepted rule for this comparison.',result:'unknown' as const,missing:[] as string[],next:'Choose a square or apply a rule.'}
  const mapped=mapRule(tree),cell=cellFor(catalog.pairs.get(pair)!,f.outcome)
  const facts=testFacts ?? (cell ? {[cell.x.dimension]:cell.x.value,[cell.y.dimension]:cell.y.value} : {})
  const result=evaluateRule(tree,facts),missing=result.missing.map(id=>ruleAxes.get(id)!.label)
  return {kind:mapped.kind,expression:formatRule(tree),explanation:mapped.kind==='tile' ? 'This rule selects '+mapped.title+'.' : mapped.explanation,
    result:result.truth,missing,next:missing.length ? 'Supply '+missing.join(', ')+' to test the case.' : 'Review the rule when either condition changes.'}
}
