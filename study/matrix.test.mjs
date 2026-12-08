import test from 'node:test'
import assert from 'node:assert/strict'
import {areas, comparisons} from './copy.mjs'
import {turnReading} from './engineering/reading-library.mjs'
import {turnReadings, sliceTurn, encodeFaces, decodeFaces} from './solid.mjs'
import {examplesFor, outcomeReading} from './methods.mjs'
import {activityReadings} from './face-readings.mjs'
import {project, rearrange} from './matrix.mjs'

test('The reviewed draft follows its two conditions when a presenter rearranges the face', () => {
  const layout = rearrange(rearrange({}, 'rows'), 'transpose')
  const view = project(areas.use, layout)
  const cell = view.cells.find(c => c.row === 2 && c.column === 1)
  assert.equal(cell.id, 'review')
  assert.equal(cell.conditions, 'Verification effort · Low / Determinism · Low')
  assert.equal(areas.use.choices[cell.id][2], 'model')
  const ids=view.cells.map(c=>c.id)
  const turned = turnReadings(ids, {}, sliceTurn('bottom'))
  const technical = turnReadings(ids, turned, sliceTurn('bottom'))
  assert.equal(outcomeReading(areas.use,cell.id,technical.review[0]).title, 'Cited draft')
  const upper = view.cells.find(c => c.row === 1 && c.column === 1)
  assert.equal(outcomeReading(areas.use,upper.id,technical[upper.id]?.[0]).title, 'Use rules')
  // An unrelated comparison has its own recommendation at the same position.
  assert.equal(project(comparisons.exposure).cells.find(c => c.row === 2 && c.column === 1).title, 'Try a draft')
})

test('Tracing a policy decision explains its rule while tracing a change in results offers anomaly detection', () => {
  const policy = examplesFor(comparisons.risk, 'trace')
  const outcomes = examplesFor(areas.eval, 'trace')
  assert.equal(policy[0][2], 'rules')
  assert.equal(outcomes[0][2], 'detect')
  assert.ok(outcomes.some(([, , method]) => method === 'labor'), 'A reviewer can check a flagged case')
})

test('The activity cube keeps the selected task through a full row turn and a reversible detour into the evidence',()=>{
  const entries=examplesFor(areas.use,'lead'),ids=entries.map(r=>r[2])
  const titles=positions=>entries.map(row=>activityReadings(row)[positions[row[2]]?.[0]??0].title)
  const row=sliceTurn('bottom')
  const method=turnReadings(ids,{},row)
  const tools=turnReadings(ids,method,row)
  assert.deepEqual(titles(tools),['Set terms','Gather evidence','Claude citations','LangGraph interrupts'])
  const evidence=turnReadings(ids,tools,sliceTurn('left',-1))
  assert.deepEqual(titles(evidence).slice(2),['Source passages','LangGraph interrupts'])
  const back=turnReadings(ids,evidence,sliceTurn('left'))
  assert.deepEqual(back,tools)
  const check=turnReadings(ids,back,row)
  assert.deepEqual(titles(check).slice(2),['Supported options','Next decision'])
  assert.deepEqual(titles(turnReadings(ids,check,row)).slice(2),['Prepare options','Pass the case'])
})

test('A shared claims shortlist keeps its quarter-end evidence when the receiver turns the adjacent piece',()=>{
  const claim=turnReading('claims','task','lead')
  const bid=turnReading('procurement','task','lead')
  const rows=examplesFor(comparisons.task,'lead'),ids=rows.map(r=>r[2])
  const read=(which,positions,id)=>activityReadings(rows.find(r=>r[2]===id),which.activities[id])[positions[id]?.[0]??0]
  const tools=turnReadings(ids,turnReadings(ids,{},sliceTurn('bottom')),sliceTurn('bottom'))
  const turned=turnReadings(ids,tools,sliceTurn('left',-1))
  const received=decodeFaces(ids,encodeFaces(ids,turned,0),0)
  const evidence=read(claim,received,'draft')
  assert.equal(evidence.title,'Dated claim notes')
  assert.match(evidence.context,/quarter end/)
  assert.equal(read(bid,received,'draft').title,'Bid and addendum')
  const adjacent=turnReadings(ids,received,sliceTurn('right'))
  assert.deepEqual(read(claim,adjacent,'draft'),evidence)
  assert.equal(read(claim,adjacent,'handoff').title,'Claims lead')
  assert.equal(read(bid,received,'draft').label,'Evidence')
  const restored=turnReadings(ids,received,sliceTurn('left'))
  assert.equal(read(claim,restored,'draft').title,'Claude API')
})
