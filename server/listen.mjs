import {createServer} from 'node:http'

export async function listen(app, env = process.env) {
  const input = env.PORT ?? '3000'
  const port = Number(input)
  if (!/^\d+$/.test(input) || port > 65535) throw new Error('PORT must be an integer from 0 to 65535.')
  const server = createServer({headersTimeout: 10000, requestTimeout: 15000}, app)
  await new Promise((resolve,reject) => {
    server.once('error',reject)
    server.listen(port,env.HOST || '0.0.0.0',resolve)
  })
  return server
}
