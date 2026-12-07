import {databaseOptions} from './db-config.mjs'
import {startProduction} from './index.mjs'
import {installWorkspaceSchema} from './setup-schema.mjs'

try {
  const options = databaseOptions(process.env,true)
  if (!options) throw new Error('Set DB_HOST, DB_NAME, DB_SETUP_USER and DB_SETUP_PASSWORD for this setup release.')
  await installWorkspaceSchema(options)
  console.log('Workspace schema is ready.')
  const server = await startProduction()
  console.log('Adjustable 2×2 listening on port ' + server.address().port)
} catch (error) {
  console.error('Workspace setup stopped:',error.code || error.message)
  process.exitCode = 1
}
