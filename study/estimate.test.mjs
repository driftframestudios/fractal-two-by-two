import test from 'node:test'
import assert from 'node:assert/strict'
import {estimate} from './copy.mjs'

test('The monthly workload keeps the time a rounded unit price would lose', () => {
  const reading = estimate({monthly:10000, rate:100, pace:16})
  assert.equal(reading.unit, '$6 per review')
  assert.equal(reading.time, '625 hours')
  assert.equal(reading.total, '$62,500')
})
