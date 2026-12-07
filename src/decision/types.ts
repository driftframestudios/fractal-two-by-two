import type {Rule} from './rules.ts'
import type {Example,Topic} from '../../study/field-location.mjs'
import type {SetupInputs} from '../../study/engineering/setups.mjs'
// IDs are scoped to their author. "high" alone cannot identify an endpoint.
export interface Endpoint {dimension: string; value: string}
export interface Axis {id: string; label: string; endpoints: readonly (readonly [string, string])[]}
export interface Outcome {id: string; title: string; reading: string; edge?: string}
export interface Intersection {x: Endpoint; y: Endpoint; outcome: Outcome}
export interface Pair {
  id: string; area: string; prompt: string; x: Axis; y: Axis
  cells: readonly Intersection[]
}
export interface Area {id: string; label: string; primary: string; parent?: string}
export interface Edge {id: string; area: string; pair: string; outcome: string; to: string; kind: 'child' | 'related'}
export interface Catalog {
  version: number
  areas: ReadonlyMap<string, Area>; pairs: ReadonlyMap<string, Pair>; axes: ReadonlyMap<string, Axis>
  edges: ReadonlyMap<string, Edge>; parents: ReadonlyMap<string, Edge>
}
export interface Layout {rows?: boolean; cols?: boolean; transpose?: boolean}
export interface Frame {area: string; pair: string; layout: Layout; outcome?: string; rule?: Rule}
export interface Step {edge: string; from: Frame}
export interface Work {rate: number | null; pace: number | null; monthly: number | null}
export type Role = 'business' | 'engineering'
export type JsonValue = string | number | boolean | null | JsonValue[] | {[key: string]: JsonValue}
export interface SetupRef {version:1; example:Example; variant:0|1; topic:Topic}
export interface Scenario {
  setup?: SetupRef; exampleFigures?: true
  revision: number; area: string; comparison: string; role: Role; work: Work
  selections: Record<string, string>; layouts: Record<string, Layout>; paths: Record<string, Step[]>
  investment?: JsonValue; rules?: Record<string,Rule>
}
export type SceneCommand =
  | {type: 'select' | 'visit'; outcome: string}
  | {type: 'reorder'; axis: 'rows' | 'cols' | 'transpose'}
  | {type: 'replace'; pair: string; layout?: Layout}
  | {type: 'browse'; area: string}
  | {type: 'return'}
  | {type: 'work'; work: Work}
  | {type: 'role'; role: Role}
export type CoreCommand = SceneCommand
export type Command = CoreCommand | {type:'apply-setup'; setup:SetupRef; inputs:SetupInputs} | {type: 'reset-example'} | {type: 'financials'; work: Work; investment: unknown} | {type: 'rule'; rule: unknown}
export type RecoveryCode = 'catalog' | 'destination' | 'mapping' | 'cycle' | 'pair' | 'outcome' | 'path' | 'work' | 'role' | 'format' | 'limit' | 'version' | 'rule' | 'investment'
export interface Recovery {code: RecoveryCode; area: string; field: string; message: string; next: string}
export type Result<T> = {ok: true; value: T} | {ok: false; error: Recovery}
export const success = <T>(value: T): Result<T> => ({ok: true, value})
export const failure = (code: RecoveryCode, area: string, field: string, message: string, next: string): {ok: false; error: Recovery} => ({
  ok: false, error: {code, area, field, message, next}
})
export const MAX_PATH = 12
export const defaultWork: Work = {rate: 100, pace: 20, monthly: 10000}
export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
