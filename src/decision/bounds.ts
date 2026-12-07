import {failure, isRecord, success, type JsonValue, type Result} from './types.ts'

export const MAX_FILE = 98304, MAX_LINK = 8192, MAX_JSON_DEPTH = 32
const tooLarge = () => failure('limit','use','scenario','This decision exceeds the import limits.','Open a shorter route or use a smaller scenario file.')
export function parseBoundedJson(text: string, max = MAX_FILE, depthLimit = MAX_JSON_DEPTH): Result<unknown> {
  if (typeof text !== 'string' || text.length > max) return tooLarge()
  let quoted = false, escaped = false, depth = 0
  // Check nesting before JSON.parse can allocate the entire tree.
  for (const ch of text) {
    if (quoted) {
      if (escaped) escaped = false
      else if (ch === '\\') escaped = true
      else if (ch === '"') quoted = false
    } else if (ch === '"') quoted = true
    else if (ch === '{' || ch === '[') {if (++depth > depthLimit) return tooLarge()}
    else if (ch === '}' || ch === ']') depth--
  }
  try {return success(JSON.parse(text) as unknown)}
  catch {return failure('format','use','scenario','This is not a complete JSON decision.','Use the original decision link or export the scenario again.')}
}
export function boundedValue(raw: unknown): JsonValue {
  let nodes = 0, characters = 0
  function walk(v: unknown, depth: number): JsonValue {
    if (depth > 18 || ++nodes > 4096) throw new Error('This record exceeds its size limit.')
    if (typeof v === 'string') {
      characters += v.length
      if (v.length > 4096 || characters > MAX_FILE / 2) throw new Error('This record contains too much text.')
      return v
    }
    if (v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) return v
    if (Array.isArray(v) && v.length <= 1024) return v.map(x => walk(x, depth + 1))
    if (isRecord(v)) {
      const result: Record<string, JsonValue> = {}
      for (const [id, value] of Object.entries(v)) {
        if (!/^[a-z][a-z0-9_-]{0,64}$/i.test(id) || ['__proto__','constructor','prototype'].includes(id)) throw new Error('Unrecognized field.')
        result[id] = walk(value, depth + 1)
      }
      return result
    }
    throw new Error('Only bounded JSON values can be saved.')
  }
  return walk(raw, 0)
}
export function readLink(input: string): Result<string> {
  if (input.length > MAX_LINK + 2048) return tooLarge()
  let hash = input
  if (!input.startsWith('#')) {
    try {hash = new URL(input).hash} catch {return failure('format','use','link','This link is incomplete.','Paste the full decision link.')}
  }
  if (hash.length > MAX_LINK) return tooLarge()
  if (!/^#scenario=[A-Za-z0-9_-]+$/.test(hash)) return failure('format','use','link','This link has no readable decision.','Paste a link made with Share decision.')
  try {
    const bytes = Uint8Array.from(atob(hash.slice(10).replaceAll('-','+').replaceAll('_','/')), c => c.charCodeAt(0))
    return success(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
  } catch {return failure('format','use','link','Part of this decision link is unreadable.','Request the original link or open a scenario file.')}
}
export function writeLink(text: string): Result<string> {
  if (text.length > MAX_LINK) return failure('limit','use','link','These assumptions are too large for a portable link.','Save a scenario file to include the complete decision.')
  const bytes = new TextEncoder().encode(text)
  const hash = '#scenario=' + btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join('')).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
  return hash.length <= MAX_LINK ? success(hash) : failure('limit','use','link','These assumptions are too large for a portable link.','Save a scenario file to include the complete decision.')
}
