// Preserve the authoring URLs. A new item or an edited link must use its own source.
const copyleft = '5af657a34da7a73d1ad0e497'
const archives = [
  {
    item: '5af76f934da7a73d1ad0e49e',
    original: 'https://www.unicode.org/copyright.html#Exhibit1',
    local: '/archive-embeds/unicode-exhibit-1.html#Exhibit1'
  },
  {
    item: '5af771da4da7a73d1ad0e4a5',
    original: 'https://www.xfree86.org/3.3.6/COPYRIGHT2.html#5_%5Bunder_General%5D',
    local: '/archive-embeds/xfree86-general.html#5'
  }
]

export function frameSource (item, link = item.link) {
  if (item.project !== copyleft) return link
  const match = archives.find(entry => item._id === entry.item && link === entry.original)
  return match ? match.local : link
}

export function frameSandbox (src) {
  return archives.some(entry => entry.local === src)
    ? ''
    : 'allow-same-origin allow-scripts allow-popups allow-forms'
}

export function needsTerrainTimer (item, vendor) {
  return item.project === '5ae758306a7e3c115efca108' &&
    item._id === '5ae75f6b6a7e3c115efca10b' &&
    item.link === 'https://t-h-e-s-p-a-c-e.com/LLU/' &&
    vendor === 'Apple Computer, Inc.'
}
