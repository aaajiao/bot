import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { frameSource, frameSandbox, landscapeSource } from '../client/artwork-embeds.mjs'

const read = name => readFileSync(new URL('../static/archive-embeds/' + name, import.meta.url))
const manifest = JSON.parse(read('manifest.json'))
const digest = data => createHash('sha256').update(data).digest('hex')

test('each archived license matches its manifest and can render without remote assets', () => {
  for (const entry of manifest.files) {
    const text = read(entry.slug + '.txt')
    assert.equal(text.length, entry.text_bytes)
    assert.equal(digest(text), entry.text_sha256)
    if (entry.content_type === 'text/plain; charset=utf-8') {
      assert.equal(entry.source_sha256, entry.text_sha256)
      assert.equal(entry.source_bytes, text.length)
      continue
    }
    const html = read(entry.slug + '.html')
    assert.equal(digest(html), entry.html_sha256)
    const source = html.toString()
    assert.match(source, /http-equiv="Content-Security-Policy"[^>]+default-src 'none'/i)
    assert.doesNotMatch(source, /<(script|iframe|object|embed|link|form|base)\b|\bon\w+\s*=\s*["']|@import\s/i)
    assert.doesNotMatch(source, /(?:\bsrc\s*=\s*["']?|url\(\s*["']?)https?:/i)
  }
})

test('all ten original copyleft items use the local archive without rewriting the edited link', () => {
  const cases = [
    ['unicode-exhibit-1.html#Exhibit1', '5af76f934da7a73d1ad0e49e'],
    ['vim-license.html', '5af76fbe4da7a73d1ad0e49f', true],
    ['unlicense.html', '5af76ff94da7a73d1ad0e4a0'],
    ['wtfpl.txt', '5af770b44da7a73d1ad0e4a1'],
    ['openldap-license.html', '5af7710a4da7a73d1ad0e4a2'],
    ['apache-license-2.0.html', '5af771404da7a73d1ad0e4a3', true],
    ['gnu-gpl-3.0.html', '5af771b54da7a73d1ad0e4a4', true],
    ['xfree86-general.html#5', '5af771da4da7a73d1ad0e4a5'],
    ['cecill-2.0.txt', '5af771fd4da7a73d1ad0e4a6'],
    ['ruby-license.txt', '5af772244da7a73d1ad0e4a7']
  ]
  for (const [file, id, previouslyHosted] of cases) {
    const [name, fragment] = file.split('#')
    const entry = manifest.files.find(f => f.slug === name.replace(/\.(html|txt)$/, ''))
    const link = previouslyHosted ? 'https://bot-gluttony.com/archive-embeds/' + file : entry.original_page
    const item = Object.freeze({ project: '5af657a34da7a73d1ad0e497', _id: id, link })
    const displayed = frameSource(item)
    assert.equal(displayed, '/archive-embeds/' + file)
    assert.equal(frameSandbox(displayed), previouslyHosted ? 'allow-popups' : '')
    assert.match(frameSandbox(link), /allow-scripts/)
    assert.equal(frameSource({ ...item, project: 'copy' }), link)
    assert.equal(frameSource({ ...item, _id: 'copy' }), link)
    assert.equal(frameSource(item, 'https://example.org/'), 'https://example.org/')
    assert.equal(frameSource(item, ''), '')
    assert.equal(digest(read(name)), name.endsWith('.html') ? entry.html_sha256 : entry.text_sha256)
    if (fragment) {
      const html = read(name).toString()
      assert.ok(html.toLowerCase().includes('name="' + fragment.toLowerCase() + '"'))
      assert.ok(html.includes(fragment === '5' ? '2.2.1. General' : 'EXHIBIT 1'))
      assert.doesNotMatch(html, /\b(?:src|href)\s*=|url\(/i)
    }
  }
})

test('only the original berlin frame resolves to the local terrain', () => {
  const item = Object.freeze({ project: '5ae758306a7e3c115efca108', _id: '5ae75f6b6a7e3c115efca10b', link: manifest.landscape.source })
  assert.equal(landscapeSource, '/archive-embeds/' + manifest.landscape.file)
  assert.equal(frameSource(item), landscapeSource)
  assert.equal(frameSandbox(landscapeSource), 'allow-scripts')
  for (const field of ['project', '_id']) {
    assert.equal(frameSource({ ...item, [field]: 'other' }), item.link)
  }
  assert.equal(frameSource(item, 'https://example.org/'), 'https://example.org/')
  assert.equal(frameSource(item, ''), '')
})

test('the landscape uses only the archived drawing code and stops when hidden', () => {
  const record = manifest.landscape
  const html = read(record.file).toString()
  assert.equal(digest(html), record.html_sha256)
  assert.doesNotMatch(html, /http-equiv="refresh"|\b(?:src|href)\s*=/i)
  assert.match(html, /default-src 'none'/)
  const [script] = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1])
  const hash = createHash('sha256').update(script).digest('base64')
  assert.ok(html.includes("script-src 'sha256-" + hash + "';"))
  const terrain = script.slice(script.indexOf('      function Terrain'), script.indexOf('      const display'))
  assert.equal(digest(terrain), record.terrain_functions_sha256)
  assert.equal(record.refresh_ms, 10000)

  const ctx = { fillRect () {} }
  const canvas = { getContext: () => ctx }
  const window = { innerWidth: 0, innerHeight: 0, parent: {}, addEventListener (name, fn) { this[name] = fn } }
  let pending
  let calls = 0
  runInNewContext(script, {
    document: { getElementById: () => canvas }, window,
    Math: Object.assign(Object.create(Math), { random () { calls++; return 0.5 } }),
    setTimeout (fn, delay) { pending = { fn, delay }; return pending },
    clearTimeout (id) { if (pending === id) pending = null }
  })
  assert.equal(calls, 0)
  assert.ok(pending.delay < record.refresh_ms)
  window.innerWidth = 1000
  window.innerHeight = 2000
  for (let frame = 1; frame <= 2; frame++) {
    pending.fn()
    assert.deepEqual([canvas.width, canvas.height], [1000, 2000])
    assert.equal(calls, frame * (513 * 513 - 4))
    assert.equal(pending.delay, record.refresh_ms)
  }
  window.message({ source: {}, data: 'bot:landscape-ended' })
  window.message({ source: window.parent, data: 'other' })
  assert.ok(pending)
  window.message({ source: window.parent, data: 'bot:landscape-ended' })
  assert.equal(pending, null)
})
