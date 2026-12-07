import mysql from 'mysql2/promise'

export function databaseOptions(env, setup = false) {
  const user = setup ? env.DB_SETUP_USER : env.DB_USER
  const password = setup ? env.DB_SETUP_PASSWORD : env.DB_PASSWORD
  const host = env.DB_HOST
  const database = env.DB_NAME
  const port = Number(env.DB_PORT ?? '3306')
  if (!host || !database || !user || typeof password !== 'string') return undefined
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('DB_PORT must identify a MySQL TCP port.')
  const tls = env.DB_TLS
  if (tls !== undefined && !['required','disabled'].includes(tls)) throw new Error('Set DB_TLS to required or disabled.')
  return {
    host, port, user, password, database,
    charset:'UTF8MB4', timezone:'Z', connectTimeout:5000,
    ...(tls === 'required' ? {ssl:{rejectUnauthorized:true, ...(env.DB_CA ? {ca:env.DB_CA} : {})}} : {})
  }
}

export function workspacePool(options) {
  return mysql.createPool({...options, connectionLimit:5, queueLimit:16})
}

export function setupConnection(options) {
  return mysql.createConnection(options)
}
