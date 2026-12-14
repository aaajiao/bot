import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { frameSource, frameSandbox, needsTerrainTimer } from '../client/artwork-embeds.mjs'

const read = name => readFileSync(new URL('../static/archive-embeds/' + name, import.meta.url))
const manifest = JSON.parse(read('manifest.json'))
const digest = data => createHash('sha256').update(data).digest('hex')

test('each archived license matches its manifest', () => {
  for (const entry of manifest.files) {
    const text = read(entry.slug + '.txt')
    const html = read(entry.slug + '.html')
    assert.equal(text.length, entry.text_bytes)
    assert.equal(digest(text), entry.text_sha256)
    assert.equal(digest(html), entry.html_sha256)
  }
})

test('only the two original copyleft links render the static sections', () => {
  for (const [slug, id, fragment, heading] of [
    ['unicode-exhibit-1', '5af76f934da7a73d1ad0e49e', 'Exhibit1', 'EXHIBIT 1'],
    ['xfree86-general', '5af771da4da7a73d1ad0e4a5', '5', '2.2.1. General']
  ]) {
    const link = manifest.files.find(file => file.slug === slug).original_page
    const item = Object.freeze({ project: '5af657a34da7a73d1ad0e497', _id: id, link })
    const displayed = frameSource(item)
    assert.equal(displayed, '/archive-embeds/' + slug + '.html#' + fragment)
    assert.equal(frameSandbox(displayed), '')
    assert.match(frameSandbox(link), /allow-scripts/)
    assert.equal(frameSource({ ...item, project: 'copy' }), link)
    assert.equal(frameSource({ ...item, _id: 'copy' }), link)
    assert.equal(frameSource(item, 'https://example.org/'), 'https://example.org/')
    assert.equal(frameSource(item, ''), '')
    const html = read(slug + '.html').toString()
    assert.ok(html.toLowerCase().includes('name="' + fragment.toLowerCase() + '"'))
    assert.ok(html.includes(heading))
    assert.ok(html.includes("default-src 'none'"))
    assert.doesNotMatch(html, /<(script|iframe|img|object|embed|link|form)\b|\b(?:src|href)\s*=|url\(/i)
  }
})

test('only the original berlin landscape in Apple browsers needs a refresh fallback', () => {
  const apple = 'Apple Computer, Inc.'
  const item = { project: '5ae758306a7e3c115efca108', _id: '5ae75f6b6a7e3c115efca10b', link: 'https://t-h-e-s-p-a-c-e.com/LLU/' }
  assert.equal(frameSource(item), item.link)
  assert.ok(needsTerrainTimer(item, apple))
  assert.ok(!needsTerrainTimer(item, 'Google Inc.'))
  for (const field of Object.keys(item)) {
    assert.ok(!needsTerrainTimer({ ...item, [field]: 'changed' }, apple))
  }
})
