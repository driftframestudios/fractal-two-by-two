declare module '*/study/copy.mjs' {
  export const areas: Readonly<Record<string, import('./catalog.ts').AuthoredArea>>
  export const comparisons: Readonly<Record<string, import('./catalog.ts').AuthoredArea>>
}
