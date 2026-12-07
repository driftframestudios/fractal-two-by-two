import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogSource, loadCatalog, projectFrame} from '../src/decision/catalog.ts'
import {firstScenario, reduceScenario, frameAt, pathAt, childDepth} from '../src/decision/reducer.ts'
import {architectureFor} from '../src/decision/architecture.ts'

const apply = (s, cmd) => {const r = reduceScenario(s, cmd); assert.equal(r.ok, true, JSON.stringify(r)); return r.value}

test('A presenter can explain the moved draft, explore Models, and recover its conditions after changing the comparison', () => {
  let s = apply(firstScenario(), {type:'reorder', axis:'rows'})
  s = apply(s, {type:'reorder', axis:'transpose'})
  const c = projectFrame(frameAt(s)).cells.find(x => x.row === 2 && x.column === 1)
  assert.deepEqual([c.outcome.title,c.x,c.y], ['Review together',{dimension:'determinism',value:'low'},{dimension:'verification',value:'low'}])
  s = apply(s, {type:'visit',outcome:c.outcome.id})
  assert.equal(s.area, 'model')
  assert.equal(childDepth(s), 0, 'A related decision keeps its return route without increasing nesting.')
  s = apply(s, {type:'return'})
  s = apply(s, {type:'replace',pair:'workload'})
  assert.equal(frameAt(s).outcome, undefined)
  assert.equal(projectFrame(frameAt(s)).cells[0].outcome.title,'Ask an expert')
  const cannot = reduceScenario(s,{type:'replace',pair:'delivery'})
  assert.deepEqual([cannot.error.code,cannot.error.area,cannot.error.field],['pair','use','pair'])
  s = apply(s,{type:'replace',pair:'task'})
  assert.equal(frameAt(s).outcome,'review')
  assert.equal(projectFrame(frameAt(s)).cells.find(x => x.outcome.id === 'review').column, 1)
  assert.equal(architectureFor('task','audit').title, 'Rules with an exception queue')
})

test('The actual Delivery entry survives browsing away; a direct new visit can retrace Evaluation instead', () => {
  let s = apply(firstScenario(), {type:'browse',area:'model'})
  s = apply(s,{type:'reorder',axis:'cols'})
  s = apply(s,{type:'visit',outcome:'group'})
  s = apply(apply(s,{type:'browse',area:'eval'}),{type:'browse',area:'delivery'})
  assert.equal(pathAt(s).at(-1).edge,'model.group')
  assert.deepEqual(frameAt(apply(s,{type:'return'})),{area:'model',pair:'model',outcome:'group',layout:{cols:true}})
  const direct = apply(firstScenario(),{type:'browse',area:'delivery'})
  assert.equal(childDepth(direct),1)
  assert.equal(frameAt(apply(direct,{type:'return'})).outcome,'stage')
})

test('The catalog author can locate a broken destination, missing intersection or circular child route before the cube opens', () => {
  const source = structuredClone(catalogSource)
  source.areas.model.choices.group[2] = 'unpublished'
  const dest = loadCatalog(source)
  assert.deepEqual([dest.error.code,dest.error.area,dest.error.field],['destination','model','pairs.model.choices.group'])
  assert.match(dest.error.next, /destination/)
  source.areas.model.choices.group[2] = 'delivery'
  delete source.areas.delivery.cells.checks.linked
  assert.equal(loadCatalog(source).error.field,'pairs.delivery.cells.checks.linked')
  const circular = structuredClone(catalogSource)
  circular.areas.delivery.choices.plan[2] = 'eval'
  circular.children.push('delivery.plan')
  assert.equal(loadCatalog(circular).error.code,'cycle')
})
