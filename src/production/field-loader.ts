// The host and the panel await the same import, including Vite's stylesheet check.
const load = () => import('./FieldPanel')
let pending: ReturnType<typeof load> | undefined

export function fieldPanel() {
  return pending ??= load()
}
