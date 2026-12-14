// Preserve the authoring URLs. A new item or an edited link must use its own source.
const copyleft = '5af657a34da7a73d1ad0e497'
const archives = [
  {
    item: '5af76f934da7a73d1ad0e49e',
    original: 'https://www.unicode.org/copyright.html#Exhibit1',
    local: '/archive-embeds/unicode-exhibit-1.html#Exhibit1'
  },
  {
    item: '5af76fbe4da7a73d1ad0e49f',
    original: 'https://bot-gluttony.com/archive-embeds/vim-license.html',
    local: '/archive-embeds/vim-license.html',
    sandbox: 'allow-popups'
  },
  {
    item: '5af76ff94da7a73d1ad0e4a0',
    original: 'https://unlicense.org/',
    local: '/archive-embeds/unlicense.html'
  },
  {
    item: '5af770b44da7a73d1ad0e4a1',
    original: 'https://www.wtfpl.net/txt/copying/',
    local: '/archive-embeds/wtfpl.txt'
  },
  {
    item: '5af7710a4da7a73d1ad0e4a2',
    original: 'https://www.openldap.org/doc/admin21/license.html',
    local: '/archive-embeds/openldap-license.html'
  },
  {
    item: '5af771404da7a73d1ad0e4a3',
    original: 'https://bot-gluttony.com/archive-embeds/apache-license-2.0.html',
    local: '/archive-embeds/apache-license-2.0.html',
    sandbox: 'allow-popups'
  },
  {
    item: '5af771b54da7a73d1ad0e4a4',
    original: 'https://bot-gluttony.com/archive-embeds/gnu-gpl-3.0.html',
    local: '/archive-embeds/gnu-gpl-3.0.html',
    sandbox: 'allow-popups'
  },
  {
    item: '5af771da4da7a73d1ad0e4a5',
    original: 'https://www.xfree86.org/3.3.6/COPYRIGHT2.html#5_%5Bunder_General%5D',
    local: '/archive-embeds/xfree86-general.html#5'
  },
  {
    item: '5af771fd4da7a73d1ad0e4a6',
    original: 'https://cecill.info/licences/Licence_CeCILL_V2-en.txt',
    local: '/archive-embeds/cecill-2.0.txt'
  },
  {
    item: '5af772244da7a73d1ad0e4a7',
    original: 'https://www.ruby-lang.org/en/about/license.txt',
    local: '/archive-embeds/ruby-license.txt'
  }
]

export const landscapeSource = '/archive-embeds/limited-landscape.html'

export function frameSource (item, link = item.link) {
  if (item.project === '5ae758306a7e3c115efca108' &&
      item._id === '5ae75f6b6a7e3c115efca10b' &&
      link === 'https://t-h-e-s-p-a-c-e.com/LLU/') {
    return landscapeSource
  }
  if (item.project !== copyleft) return link
  const match = archives.find(entry => item._id === entry.item && link === entry.original)
  return match ? match.local : link
}

export function frameSandbox (src) {
  if (src === landscapeSource) return 'allow-scripts'
  const match = archives.find(entry => entry.local === src)
  if (!match) return 'allow-same-origin allow-scripts allow-popups allow-forms'
  // Only legacy snapshots with an explicit original-source link open a tab.
  return match.sandbox ?? ''
}
