import {createHash} from 'node:crypto'
import {WORKSPACE_SCHEMA} from './workspace-store.mjs'
import {setupConnection} from './db-config.mjs'

const tables = [
  {
    name:'adjustable_workspace_schema',
    ddl:`CREATE TABLE IF NOT EXISTS adjustable_workspace_schema (
      id TINYINT UNSIGNED PRIMARY KEY,
      version INT UNSIGNED NOT NULL
    ) ENGINE=InnoDB`,
    columns:{id:'tinyint unsigned',version:'int unsigned'}
  },
  {
    name:'adjustable_workspaces',
    ddl:`CREATE TABLE IF NOT EXISTS adjustable_workspaces (
      verifier BINARY(32) PRIMARY KEY,
      origin VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      expires_at BIGINT UNSIGNED NOT NULL,
      revision INT UNSIGNED NOT NULL DEFAULT 0,
      scenario MEDIUMBLOB,
      KEY workspace_expiry (expires_at),
      KEY workspace_origin (origin)
    ) ENGINE=InnoDB`,
    columns:{verifier:'binary(32)',origin:'varchar(255)',expires_at:'bigint unsigned',revision:'int unsigned',scenario:'mediumblob'}
  },
  {
    name:'adjustable_workspace_receipts',
    ddl:`CREATE TABLE IF NOT EXISTS adjustable_workspace_receipts (
      verifier BINARY(32) NOT NULL,
      command_id VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
      intent BINARY(32) NOT NULL,
      revision INT UNSIGNED NOT NULL,
      PRIMARY KEY (verifier, command_id),
      CONSTRAINT adjustable_receipt_owner FOREIGN KEY (verifier)
        REFERENCES adjustable_workspaces (verifier) ON DELETE CASCADE
    ) ENGINE=InnoDB`,
    columns:{verifier:'binary(32)',command_id:'varchar(64)',intent:'binary(32)',revision:'int unsigned'}
  }
]

async function verifyTable(connection, {name,columns}) {
  const [[table]] = await connection.execute(
    'SELECT ENGINE FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',[name])
  const [fields] = await connection.execute(
    'SELECT COLUMN_NAME, COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?',[name])
  const kinds = Object.fromEntries(fields.map(field => [field.COLUMN_NAME,field.COLUMN_TYPE]))
  if (table?.ENGINE !== 'InnoDB' || Object.entries(columns).some(([column,type]) => kinds[column] !== type)) {
    throw new Error(`Inspect the existing ${name} table before resuming setup.`)
  }
}

export async function installWorkspaceSchema(options) {
  const connection = await setupConnection(options)
  const lock = 'adjustable-setup:' + createHash('sha256').update(options.database).digest('hex').slice(0,44)
  try {
    const [[{acquired}]] = await connection.execute('SELECT GET_LOCK(?, 5) AS acquired',[lock])
    if (acquired !== 1) throw new Error('Another workspace installation is running.')
    await connection.query(tables[0].ddl)
    await verifyTable(connection,tables[0])
    const [[marker]] = await connection.query('SELECT version FROM adjustable_workspace_schema WHERE id = 1')
    if (marker && marker.version !== WORKSPACE_SCHEMA) throw new Error('This package requires a different workspace schema.')

    for (const table of tables.slice(1)) {
      await connection.query(table.ddl)
      await verifyTable(connection,table)
    }
    const [indexes] = await connection.query(`SELECT TABLE_NAME, INDEX_NAME, COLUMN_NAME, SEQ_IN_INDEX
      FROM INFORMATION_SCHEMA.STATISTICS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN (
        'adjustable_workspace_schema','adjustable_workspaces','adjustable_workspace_receipts')
      ORDER BY SEQ_IN_INDEX`)
    const expected = {
      'adjustable_workspace_schema.PRIMARY':['id'],
      'adjustable_workspaces.PRIMARY':['verifier'],
      'adjustable_workspaces.workspace_expiry':['expires_at'],
      'adjustable_workspaces.workspace_origin':['origin'],
      'adjustable_workspace_receipts.PRIMARY':['verifier','command_id']
    }
    for (const [key,columns] of Object.entries(expected)) {
      const actual = indexes.filter(row => `${row.TABLE_NAME}.${row.INDEX_NAME}` === key).map(row => row.COLUMN_NAME)
      if (actual.join(',') !== columns.join(',')) throw new Error(`Inspect the existing ${key} index before resuming setup.`)
    }
    const [[relation]] = await connection.query(`SELECT rc.DELETE_RULE, kcu.COLUMN_NAME, kcu.REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc
      JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
        ON rc.CONSTRAINT_SCHEMA = kcu.CONSTRAINT_SCHEMA AND rc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
       AND rc.TABLE_NAME = kcu.TABLE_NAME
      WHERE rc.CONSTRAINT_SCHEMA = DATABASE() AND rc.TABLE_NAME = 'adjustable_workspace_receipts'
        AND rc.REFERENCED_TABLE_NAME = 'adjustable_workspaces'`)
    if (relation?.DELETE_RULE !== 'CASCADE' || relation.COLUMN_NAME !== 'verifier' || relation.REFERENCED_COLUMN_NAME !== 'verifier') {
      throw new Error('Inspect the workspace receipt ownership constraint before resuming setup.')
    }
    if (!marker) {
      await connection.execute('INSERT INTO adjustable_workspace_schema (id, version) VALUES (1, ?)',[WORKSPACE_SCHEMA])
    }
  } finally {
    await connection.end()
  }
}
