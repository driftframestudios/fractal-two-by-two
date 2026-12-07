import {catalog} from './catalog.ts'
import {pathAt} from './reducer.ts'
import type {Layout, Role, Scenario, SceneCommand, Work} from './types.ts'

export type {SceneCommand, Work}
export interface SceneSnapshot {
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
  return {area: s.area, comparison: s.comparison, role:s.role, selections: {...s.selections}, layouts: structuredClone(s.layouts), work: {...s.work}, paths}
}
