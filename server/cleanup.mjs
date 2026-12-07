import {databaseOptions, workspacePool} from './db-config.mjs'
import {workspaceStore} from './workspace-store.mjs'

const options = databaseOptions(process.env)
if (!options) throw new Error('Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD for workspace cleanup.')
const pool = workspacePool(options)
try {console.log('Expired workspaces removed:', await workspaceStore(pool).cleanup())}
finally {await pool.end()}
