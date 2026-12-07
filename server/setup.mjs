import {site} from '../study/identity.mjs'
import {databaseOptions} from './db-config.mjs'
import {startProduction} from './index.mjs'
import {installWorkspaceSchema} from './setup-schema.mjs'

try {
  const options = databaseOptions(process.env)
  if (!options) {
    const missing = ['DB_HOST','DB_NAME','DB_USER','DB_PASSWORD'].filter(key => !process.env[key])
    throw new Error('Check the attached MySQL database. Missing hosting settings: ' + missing.join(', '))
  }
  await installWorkspaceSchema(options)
  console.log('Workspace schema is ready. Save a decision in Preview, then upload the ordinary ZIP.')
  const server = await startProduction()
  console.log(site.title + ' listening on port ' + server.address().port)
} catch (error) {
  console.error('Workspace setup stopped:',error.code || error.message)
  process.exitCode = 1
}
