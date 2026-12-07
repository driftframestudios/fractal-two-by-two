import test from 'node:test'
import assert from 'node:assert/strict'
import {estimate, reviewChange} from './copy.mjs'

test('The monthly workload keeps the time a rounded unit price would lose', () => {
  const proposal = {monthly:10000, rate:100, pace:16}
  const reading = estimate(proposal)
  assert.equal(reading.unit, '$6 per reply checked')
  assert.equal(reading.time, '625 hours')
  assert.equal(reading.total, '$62,500')
  assert.equal(reviewChange({...proposal,pace:20}, proposal),
    '125 more paid hours a month · $12,500 more a month')
  assert.match(reviewChange({...proposal,pace:20}, {...proposal,rate:95,pace:19}),
    /Monthly cost is about the same/)
  const unpriced = estimate({...proposal,rate:NaN})
  assert.equal(unpriced.time,'625 hours')
  assert.ok(unpriced.invalid && unpriced.total === undefined)
  assert.equal(estimate({...proposal,rate:0}).total,'$0')
})
