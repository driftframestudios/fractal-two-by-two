export interface SetupInputs {
  n: number
  share: number
  pace: number
  price: number
  funded: number
  setup: number
  train: number
  svc: number
}

export interface SetupTurn {
  pair: string
  outcome: string
  why: string
}

export interface SetupDefinition {
  id: string
  name: string
  owner: string
  q: string
  unit: string
  singular: string
  work: string
  service: string
  policy: string
  checkpoint: string
  a: SetupInputs
  steps: SetupTurn[]
  variants: {name: string; step: SetupTurn; change: Partial<SetupInputs>; all: boolean}[]
}

export const setups: Record<string, SetupDefinition>
