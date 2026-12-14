'use strict'

// Keep native dynamic import available during MongoDB handshake setup.
process.env.DISABLE_V8_COMPILE_CACHE = '1'

const path = require('path')
const { Nuxt } = require('@nuxt/core')
const { loadNuxtConfig } = require('@nuxt/config')

async function loadConfig(mode) {
  if (!['build', 'start'].includes(mode)) throw new Error('Use build or start.')
  process.env.NODE_ENV = 'production'
  const port = process.env.PORT === undefined ? 3000 : Number(process.env.PORT)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid PORT.')
  return loadNuxtConfig({
    rootDir: path.resolve(__dirname, '../..'),
    configOverrides: {
      dev: false,
      createRequire: 'jiti',
      _build: mode === 'build',
      _start: mode === 'start',
      server: mode === 'build' ? false : { host: process.env.HOST || '0.0.0.0', port }
    }
  })
}

async function run(mode) {
  const config = await loadConfig(mode)
  const nuxt = new Nuxt(config)
  try {
    await nuxt.ready()
    if (mode === 'build') {
      const { Builder } = require('@nuxt/builder')
      try { await new Builder(nuxt).build() } finally { await nuxt.close() }
      return
    }
    await nuxt.listen()
    let closing = false
    const shutdown = async () => {
      if (closing) return
      closing = true
      const timeout = setTimeout(() => process.exit(1), 10000)
      timeout.unref()
      try { await nuxt.close(); process.exit(0) } catch (error) { process.exit(1) }
    }
    process.once('SIGTERM', shutdown)
    process.once('SIGINT', shutdown)
  } catch (error) {
    await nuxt.close().catch(() => {})
    throw error
  }
}

module.exports = { loadConfig, run }
if (require.main === module) {
  run(process.argv[2] || 'start').catch(error => {
    console.error(error.stack || error.message)
    process.exit(1)
  })
}
