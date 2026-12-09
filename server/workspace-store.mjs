import {createHash, randomBytes} from 'node:crypto'

export const WORKSPACE_TTL = 24 * 60 * 60 * 1000
export const WORKSPACE_SCHEMA = 1
const RECEIPT_LIMIT = 128
const WORKSPACE_LIMIT = 2000
const table = 'adjustable_workspaces'
const receipts = 'adjustable_workspace_receipts'
const verifier = (origin,token) => createHash('sha256').update(origin + '\0' + token).digest()
const fingerprint = (revision,scenario) => createHash('sha256').update(JSON.stringify([revision,scenario])).digest()

async function ensureSchema(connection) {
  const [[marker]] = await connection.query('SELECT version FROM adjustable_workspace_schema WHERE id = 1')
  if (marker?.version !== WORKSPACE_SCHEMA) throw new Error('The workspace schema is unavailable.')
}

function result(kind, row, extra = {}) {
  return {kind, ...(row ? {revision: row.revision, expiresAt: new Date(row.expires_at).toISOString()} : {}), ...extra}
}

export function workspaceStore(pool, {clock = Date.now} = {}) {
  async function transaction(run, lockName) {
    const connection = await pool.getConnection()
    let admissionLocked = false, discard = false
    try {
      if (lockName) {
        const [[row]] = await connection.execute('SELECT GET_LOCK(?, 3) AS acquired',[lockName])
        if (row.acquired !== 1) return result('unavailable')
        admissionLocked = true
      }
      await connection.beginTransaction()
      try {
        const value = await run(connection)
        await connection.commit()
        return value
      } catch (error) {
        try {await connection.rollback()}
        catch {discard = true}
        throw error
      }
    } finally {
      if (discard) connection.destroy()
      else try {
        if (admissionLocked) await connection.execute('SELECT RELEASE_LOCK(?)',[lockName])
        connection.release()
      } catch {connection.destroy()}
    }
  }

  async function find(connection, origin, token, includeScenario = false) {
    if (!token) return undefined
    const [rows] = await connection.execute(
      `SELECT revision, expires_at${includeScenario ? ', scenario' : ''} FROM ${table} WHERE verifier = ? AND origin = ? FOR UPDATE`,
      [verifier(origin,token),origin])
    return rows[0]
  }

  async function cleanup() {
    await ensureSchema(pool)
    const [deleted] = await pool.execute(
      `DELETE FROM ${table} WHERE expires_at <= ? ORDER BY expires_at LIMIT 100`,[clock()])
    return deleted.affectedRows
  }

  async function execute(operation, {origin,token}, variables) {
    if (operation === 'Start') {
      await cleanup()
      const lock = 'adjustable:' + createHash('sha256').update(origin).digest('hex').slice(0,48)
      return transaction(async connection => {
        const prior = await find(connection,origin,token)
        const now = clock()
        if (prior && now < prior.expires_at) return result('ready',prior)
        const [[{total}]] = await connection.execute(
          `SELECT COUNT(*) AS total FROM ${table} WHERE origin = ?`,[origin])
        if (total >= WORKSPACE_LIMIT) return result('quota')
        const next = randomBytes(32).toString('base64url')
        const expires_at = now + WORKSPACE_TTL
        await connection.execute(
          `INSERT INTO ${table} (verifier, origin, expires_at) VALUES (?, ?, ?)`,
          [verifier(origin,next),origin,expires_at])
        return result('ready',{revision:0,expires_at},{token:next})
      }, lock)
    }

    if (!token) return result('none')
    return transaction(async connection => {
      await ensureSchema(connection)
      const row = await find(connection,origin,token,operation === 'Load')
      if (!row || clock() >= row.expires_at) return result('expired')

      const key = verifier(origin,token)
      if (operation === 'Status') return result('ready',row)
      if (operation === 'Load') return result(row.scenario ? 'loaded' : 'empty',row,{
        scenario:row.scenario?.toString('utf8')
      })
      if (operation === 'Reset') {
        await connection.execute(`DELETE FROM ${table} WHERE verifier = ?`,[key])
        return result('reset')
      }

      const {commandId, expectedRevision, scenario} = variables
      const intent = fingerprint(expectedRevision,scenario)
      const [[receipt]] = await connection.execute(
        `SELECT intent, revision FROM ${receipts} WHERE verifier = ? AND command_id = ?`,
        [key,commandId])
      if (receipt) return receipt.intent.equals(intent)
        ? result('replayed',row,{receiptRevision:receipt.revision})
        : result('conflict',row)
      if (expectedRevision !== row.revision) return result('stale',row)
      if (row.revision >= RECEIPT_LIMIT) return result('quota',row)

      const revision = row.revision + 1
      await connection.execute(
        `UPDATE ${table} SET scenario = ?, revision = ? WHERE verifier = ?`,
        [Buffer.from(scenario),revision,key])
      await connection.execute(
        `INSERT INTO ${receipts} (verifier, command_id, intent, revision) VALUES (?, ?, ?, ?)`,
        [key,commandId,intent,revision])
      return result('saved',{...row,revision},{receiptRevision:revision})
    })
  }

  return {execute, cleanup}
}
