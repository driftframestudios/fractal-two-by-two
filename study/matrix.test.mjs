import test from 'node:test'
import assert from 'node:assert/strict'
import {areas, comparisons} from './copy.mjs'
import {rollLabels, sliceTurn} from './solid.mjs'
import {examplesFor, faceLabel} from './methods.mjs'
import {project, rearrange} from './matrix.mjs'

test('The reviewed draft follows its two conditions when a presenter rearranges the face', () => {
  const layout = rearrange(rearrange({}, 'rows'), 'transpose')
  const view = project(areas.use, layout)
  const cell = view.cells.find(c => c.row === 2 && c.column === 1)
  assert.equal(cell.id, 'review')
  assert.equal(cell.conditions, 'Verification effort · Low / Determinism · Low')
  assert.equal(areas.use.choices[cell.id][2], 'model')
  const turned = rollLabels(view.cells, {}, sliceTurn('bottom'), 4)
  const technical = rollLabels(view.cells, turned, sliceTurn('bottom'), 4)
  assert.equal(faceLabel(areas.use,cell,technical.review), 'Cited draft')
  const upper = view.cells.find(c => c.row === 1 && c.column === 1)
  assert.equal(faceLabel(areas.use,upper,technical[upper.id]), 'Use rules')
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
