'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { listener } = require('./server.cjs')
const root = path.resolve(__dirname, '../..')

test('starting is explicit and development binds to loopback by default', () => {
  const saved = { ...process.env }
  try {
    delete process.env.HOST
    delete process.env.PORT
    assert.deepEqual(listener('start'), { host: '0.0.0.0', port: 3000 })
    assert.deepEqual(listener('dev'), { host: '127.0.0.1', port: 3000 })
    process.env.HOST = '127.0.0.1'
    process.env.PORT = '31337'
    assert.deepEqual(listener('start'), { host: '127.0.0.1', port: 31337 })
    assert.throws(() => listener('build'), /Use start or dev/)
    process.env.PORT = 'invalid'
    assert.throws(() => listener('start'), /Invalid PORT/)
  } finally {
    for (const key of ['HOST', 'PORT']) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
  }
})

test('importing the server for offline checks does not load the API or MongoDB', () => {
  assert.equal(require.cache[require.resolve('../../api')], undefined)
  assert.equal(require.cache[require.resolve('mongoose')], undefined)
})

test('MongoDB can load its runtime adapters using native dynamic import', async () => {
  const dir = path.dirname(require.resolve('mongodb/package.json'))
  const { resolveRuntimeAdapters } = require(path.join(dir, 'lib/runtime_adapters.js'))
  const runtime = await resolveRuntimeAdapters({})
  assert.equal(runtime.os.platform(), process.platform)
})

test('SPA manifest contains the editor, login, player and their assets', () => {
  const dist = path.join(root, 'dist')
  const manifest = JSON.parse(fs.readFileSync(path.join(dist, '.vite/manifest.json'), 'utf8'))
  const index = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  for (const page of ['index.html', 'pages/_id.vue', 'pages/login.vue', 'pages/admin/index.vue', 'pages/admin/_id.vue']) {
    assert.ok(manifest[page], page)
  }
  assert.ok(index.includes('/' + manifest['index.html'].file))
  for (const chunk of Object.values(manifest)) {
    for (const file of [chunk.file, ...(chunk.css || []), ...(chunk.assets || [])]) {
      assert.ok(file.startsWith('_nuxt/'), file)
      assert.ok(fs.statSync(path.join(dist, file)).size > 0, file)
    }
  }
})
