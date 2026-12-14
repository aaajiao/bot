'use strict'

// Real HTTP, JWT, multipart parser and item model. Files stay in a private
// temporary tree and the database and revocation store are never opened.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { randomBytes } = require('node:crypto')
const { compileFunction } = require('node:vm')
const { createRequire } = require('node:module')
const Item = require('../api/mongo/models/item')

test('authenticated editor uploads, replaces and retains media through the /api mount', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bot-upload-'))
  const uploads = path.join(root, 'static/uploads')
  const env = { LOGIN_USER: 'fixture', LOGIN_PASS: randomBytes(24).toString('hex'), JWT_SECRET: randomBytes(48).toString('hex') }
  const items = new Map()
  t.mock.method(Item.collection, 'insertOne', async doc => {
    items.set(String(doc._id), doc)
    return { acknowledged: true, insertedId: doc._id }
  })
  t.mock.method(Item.collection, 'findOne', async filter => items.get(String(filter._id)))
  t.mock.method(Item.collection, 'updateOne', async (filter, update) => {
    Object.assign(items.get(String(filter._id)), update.$set)
    return { acknowledged: true, matchedCount: 1, modifiedCount: 1 }
  })

  // Both the upload middleware and replacement controller resolve paths from __dirname.
  function load(relative, stubs) {
    const filename = path.resolve(__dirname, '..', relative)
    const localRequire = createRequire(filename)
    const entry = { exports: {} }
    const run = compileFunction(fs.readFileSync(filename, 'utf8'), ['require', 'module', '__dirname', 'process'], { filename })
    run(name => Object.hasOwn(stubs, name) ? stubs[name] : localRequire(name), entry, path.dirname(path.join(root, relative)), { env })
    return entry.exports
  }
  let server
  t.after(async () => {
    if (server?.listening) await new Promise(resolve => server.close(resolve))
    fs.rmSync(root, { recursive: true, force: true })
  })
  const api = load('api/index.js', {
    dotenv: { config() {} },
    mongoose: { connect: async () => {}, connection: { on() {} } },
    './token-revocations': {
      tokenDigest: require('../api/token-revocations').tokenDigest,
      createStore: () => ({ assertReadable() {}, isRevoked: () => false })
    },
    './mongo/controllers/itemController': load('api/mongo/controllers/itemController.js', {
      del: files => require('del')(files, { cwd: root })
    })
  })
  const app = require('connect')()
  app.use(api.path, api.handler)
  app.use((err, req, res, next) => { res.statusCode = err.status || 500; res.end(err.code || err.name) })
  await new Promise(resolve => { server = app.listen(0, '127.0.0.1', resolve) })
  const base = 'http://127.0.0.1:' + server.address().port + '/api/'
  const post = (route, body, headers) => fetch(base + route, { method: 'POST', body, headers, signal: AbortSignal.timeout(5000) })
  function form(fields, filename) {
    const data = new FormData()
    const item = { TUID: 'fixture', type: 'image', project_id: '0123456789abcdef01234567',
      startTime: 0, endTime: 100, x: 1, y: 2, width: 640, height: 480, zIndex: 50, ...fields }
    for (const [name, value] of Object.entries(item)) data.append(name, value)
    if (filename) data.append('file', new Blob(['fixture'], { type: 'image/png' }), filename)
    return data
  }

  assert.equal((await post('item/create', form({}, 'anonymous.png'))).status, 401)
  assert.deepEqual(fs.readdirSync(uploads), [])
  const login = await post('auth/login', JSON.stringify({ username: env.LOGIN_USER, password: env.LOGIN_PASS }), { 'Content-Type': 'application/json' })
  assert.equal(login.status, 200)
  const auth = { Authorization: 'Bearer ' + (await login.json()).token }
  const created = await post('item/create', form({}, '测试.png'), auth)
  assert.equal(created.status, 200)
  const { data } = await created.json()
  assert.match(data.file.name, /^\d+_测试\.png$/)
  assert.equal(data.file.mimetype, 'image/png')
  assert.equal(data.source, '/uploads/' + data.file.name)
  assert.equal(fs.readFileSync(path.join(uploads, data.file.name), 'utf8'), 'fixture')
  const update = 'item/update/' + data._id
  assert.equal((await post(update, form({ fileChanged: false, x: 99 }), auth)).status, 200)
  assert.equal(items.get(data._id).file.name, data.file.name)
  assert.equal(items.get(data._id).x, 99)
  assert.equal((await post(update, form({ fileChanged: true }, 'replacement.png'), auth)).status, 200)
  const replacement = items.get(data._id).file.name
  assert.match(replacement, /^\d+_replacement\.png$/)
  assert.deepEqual(fs.readdirSync(uploads), [replacement])
  const iframe = await post('item/create', form({ type: 'iframe', link: 'https://example.invalid/' }), auth)
  assert.equal((await iframe.json()).data.source, null)
  const duplicate = form({}, 'first.png')
  duplicate.append('file', new Blob(['extra']), 'second.png')
  assert.equal(await (await post('item/create', duplicate, auth)).text(), 'LIMIT_UNEXPECTED_FILE')
  assert.deepEqual(fs.readdirSync(uploads), [replacement])
  assert.equal(items.size, 2)
})
