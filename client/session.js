import axios from 'axios'
import { reactive } from 'vue'

export const api = axios.create()
const tokenKey = 'auth._token.local'
const state = reactive({ busy: false, redirect: '', user: null })
let bearer = ''

// Accept an existing editor session, including the previous Nuxt Auth cookie.
// The public player never needs to access or forward an editor's credentials.
function restore () {
  if (bearer) return bearer
  let value
  try { value = localStorage.getItem(tokenKey) } catch {}
  if (!value) {
    const cookie = document.cookie.split('; ').find(entry => entry.startsWith(tokenKey + '='))
    if (cookie) {
      try { value = decodeURIComponent(cookie.slice(tokenKey.length + 1)) } catch {}
    }
  }
  if (/^Bearer [^\s]+$/.test(value || '')) bearer = value
  return bearer
}

function save (value) {
  bearer = value
  try {
    if (value) localStorage.setItem(tokenKey, value)
    else localStorage.removeItem(tokenKey)
  } catch {}
  document.cookie = tokenKey + '=; Path=/; Max-Age=0; SameSite=Lax'
  state.user = null
}

api.interceptors.request.use(config => {
  const target = new URL(config.url, location.origin)
  if (target.origin !== location.origin || !target.pathname.startsWith('/api/')) {
    throw new Error('Editor requests must use the local API')
  }
  if (bearer && target.pathname !== '/api/auth/login') {
    config.headers.set('Authorization', bearer)
  }
  return config
})

export function createSession (router) {
  async function fetchUser () {
    if (!restore()) return false
    try {
      const { data } = await api.get('/api/auth/user')
      state.user = data.user
      return !!state.user
    } catch (error) {
      if (error.response?.status !== 401) throw error
      save('')
      return false
    }
  }

  return {
    $state: state,
    fetchUser,
    hasScope: scope => !!state.user?.scope?.includes(scope),
    async loginWith (strategy, { data }) {
      if (strategy !== 'local' || state.busy) return
      state.busy = true
      try {
        const response = await api.post('/api/auth/login', data)
        save('Bearer ' + response.data.token)
        if (!await fetchUser()) throw new Error('Login failed')
        const destination = state.redirect || '/'
        state.redirect = ''
        await router.replace(destination)
      } finally {
        state.busy = false
      }
    },
    async logout () {
      await api.post('/api/auth/logout', {})
      save('')
      state.redirect = ''
      await router.replace('/login')
    }
  }
}
