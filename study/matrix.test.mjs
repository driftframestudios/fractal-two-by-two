import test from 'node:test'
import assert from 'node:assert/strict'
import {areas, comparisons} from './copy.mjs'
import {project, rearrange} from './matrix.mjs'

test('The reviewed draft follows its two conditions when a presenter rearranges the face', () => {
  const layout = rearrange(rearrange({}, 'rows'), 'transpose')
  const view = project(areas.use, layout)
  const cell = view.cells.find(c => c.row === 2 && c.column === 1)
  assert.equal(cell.id, 'review')
  assert.equal(cell.conditions, 'Verification effort · Low / Determinism · Low')
  assert.equal(areas.use.choices[cell.id][2], 'model')
  // An unrelated comparison has its own recommendation at the same position.
  assert.equal(project(comparisons.exposure).cells.find(c => c.row === 2 && c.column === 1).title, 'Try a draft')
})
