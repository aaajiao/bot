'use strict'

const path = require('node:path')
const http = require('node:http')
const express = require('express')
const root = path.resolve(__dirname, '../..')

function listener (mode) {
  if (!['start', 'dev'].includes(mode)) throw new Error('Use start or dev.')
  const port = Number(process.env.PORT ?? 3000)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid PORT.')
  return { port, host: process.env.HOST || (mode === 'dev' ? '127.0.0.1' : '0.0.0.0') }
}

async function start (mode) {
  process.env.NODE_ENV = mode === 'dev' ? 'development' : 'production'
  require('dotenv').config()
  const { port, host } = listener(mode)
  const app = express()
  app.disable('x-powered-by')
  const api = require('../../api')
  app.use(api.path, api.handler)
  app.use(express.static(path.join(root, 'static'), { index: false, redirect: false }))

  const server = http.createServer(app)
  let vite
  if (mode === 'dev') {
    const { createServer } = await import('vite')
    vite = await createServer({ root, server: { middlewareMode: true, hmr: { server } } })
    app.use(vite.middlewares)
  } else {
    const dist = path.join(root, 'dist')
    app.use('/_nuxt', express.static(path.join(dist, '_nuxt'), {
      index: false, redirect: false, immutable: true, maxAge: '1y'
    }))
    // Never serve HTML for a missing upload, byte range or compiled asset.
    app.get(/^\/(?:admin(?:\/[a-f0-9]{24})?|login|callback|secure|[a-f0-9]{24})?\/?$/i, (req, res) => {
      res.set('Cache-Control', 'no-cache')
      res.sendFile(path.join(dist, 'index.html'))
    })
  }
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, host, resolve)
  })
  let closing = false
  async function close () {
    if (closing) return
    closing = true
    setTimeout(() => process.exit(1), 10000).unref()
    if (vite) await vite.close()
    server.close(() => process.exit(0))
  }
  process.once('SIGINT', close)
  process.once('SIGTERM', close)
  return server
}

module.exports = { listener, start }
if (require.main === module) {
  start(process.argv[2] || 'start').catch(error => {
    console.error('Bot startup failed', error.code || error.name)
    process.exit(1)
  })
}
