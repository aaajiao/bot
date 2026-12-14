'use strict'

const { networkInterfaces } = require('node:os')

// Nuxt 2.18.1 uses only address() when printing a wildcard listener URL.
// Keep the replacement scoped to @nuxt/server. No IP classification is needed.
exports.address = function address() {
  const local = Object.values(networkInterfaces()).flat()
    .find(entry => entry && entry.family === 'IPv4' && !entry.internal)
  return local ? local.address : '127.0.0.1'
}
