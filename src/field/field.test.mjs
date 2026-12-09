import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeReading} from './reading-contract.ts'
import {guideReading,engineeringPlan,scenarioReading} from '../../study/field-guide.mjs'
import {guideTopic,guideExample} from '../../study/field-location.mjs'
import {readView,viewAddress} from '../production/view-url.ts'

test('a shared coverage reading keeps its ranking question when a dispatcher changes the workflow',()=>{
  const choice=guideTopic('retrieval','find','benchmark')
  assert.equal(choice,'recall')
  assert.equal(guideTopic('retrieval','cite','benchmark'),'precision')
  assert.equal(guideExample('llm','use','spot','draft'),'service')
  assert.equal(guideExample('benchmark','use','review','judge'),'service')
  const url=new URL('https://example.org/?view=lab&case=sources#scenario=accepted')
  const legacy=readView(url).route
  assert.equal(legacy.topic,'sources')
  const link=viewAddress(url,{...legacy,topic:choice,example:'receipts'},url.hash)
  assert.equal(link.href,'https://example.org/?view=engineering&topic=recall&example=receipts#scenario=accepted')
  const {example,topic}=readView(link).route
  const receipt=guideReading(example,topic),claims=guideReading('claims',topic)
  assert.match(receipt.steps.at(-1)[1],/Hit@N.*exact match/)
  assert.match(claims.steps.at(-1)[1],/all crossings in the eligible group/)
  assert.equal(engineeringPlan(example,topic).owner,'Freight operations lead')
  const broken=structuredClone(scenarioReading(example))
  broken.topics.recall[2]=['Compare']
  assert.deepEqual(decodeReading(example,broken),{field:'topics.recall.step2'})
  link.searchParams.append('example','custody')
  assert.equal(readView(link).route.view,'workspace')
  link.searchParams.set('example','constructor')
  assert.equal(readView(link).route.view,'workspace')
})
