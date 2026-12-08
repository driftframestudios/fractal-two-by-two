import {catalog} from './catalog.ts'
import {pathAt} from './reducer.ts'
import {setups,type SetupTurn} from '../../study/engineering/setups.mjs'
import {turnReading,type DecisionReading} from '../../study/engineering/reading-library.mjs'
import {setupTurns} from './setup.ts'
import type {Layout, Role, Scenario, SceneCommand, Work} from './types.ts'

export type {SceneCommand, Work}
export interface SceneSnapshot {
  setup?: Scenario['setup']
  workUnit?: {example:string;name:string;policy:string;unit:string;singular:string;work:string;turns:(SetupTurn & DecisionReading)[];owner:string;checkpoint:string}
  area: string; comparison: string; role: Role; selections: Record<string, string>; layouts: Record<string, Layout>; work: Work
  paths: Record<string, {area: string; comparison: string; outcome: string; layout: Layout}[]>
}
export interface DecisionScene {
  subscribe(listener: (command: SceneCommand) => void): () => void
  restore(snapshot: SceneSnapshot): void
  align?(snapshot: SceneSnapshot): void
}
export function sceneSnapshot(s: Scenario): SceneSnapshot {
  const paths: SceneSnapshot['paths'] = {}
  // Include the canonical parent for direct child entry, even on the first render.
  for (const area of new Set([...Object.keys(s.paths), s.area])) {
    if (!catalog.areas.has(area)) continue
    paths[area] = pathAt(s, area).map(({from}) => ({area: from.area, comparison: from.area === 'use' ? from.pair : s.comparison, outcome: from.outcome!, layout: {...from.layout}}))
  }
  const def=s.setup && setups[s.setup.example]
  const context=def && s.setup ? {setup:s.setup,workUnit:{example:def.id,name:def.name,policy:def.variants[s.setup.variant].name,
    unit:def.unit,singular:def.singular,work:def.work,
    turns:setupTurns(s.setup).map(t=>({...t,...turnReading(def.id,t.pair,t.outcome)})),
    owner:def.owner,checkpoint:def.checkpoint}} : {}
  return {...context,area: s.area, comparison: s.comparison, role:s.role, selections: {...s.selections}, layouts: structuredClone(s.layouts), work: {...s.work}, paths}
}
