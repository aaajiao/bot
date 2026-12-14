import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import 'bulma/css/bulma.css'
import Layout from '../layouts/default.vue'
import { api, createSession } from './session.js'

// Load each page's data before mounting it, so media timers start together.
// Keep fetched data on the navigation, never on a shared component definition.
function page (load) {
  return async () => {
    const { default: view } = await load()
    if (!view.asyncData) return view
    return {
      ...view,
      data () {
        return { ...view.data?.call(this), ...this.$route.meta.initial }
      }
    }
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: page(() => import('../pages/index.vue')) },
    { path: '/login', component: page(() => import('../pages/login.vue')) },
    { path: '/callback', component: page(() => import('../pages/callback.vue')) },
    { path: '/secure', meta: { private: true }, component: page(() => import('../pages/secure.vue')) },
    { path: '/admin', meta: { private: true }, component: page(() => import('../pages/admin/index.vue')) },
    { path: '/admin/:id([a-fA-F0-9]{24})', meta: { private: true }, component: page(() => import('../pages/admin/_id.vue')) },
    { path: '/:id([a-fA-F0-9]{24})', component: page(() => import('../pages/_id.vue')) },
    { path: '/:unknown(.*)', component: page(() => import('../pages/error.vue')) }
  ]
})

const app = createApp(Layout)
const auth = createSession(router)
app.config.globalProperties.$auth = auth
app.config.globalProperties.$axios = api
let editorReady
router.beforeEach(async to => {
  if (!to.meta.private) return
  if (!await auth.fetchUser()) {
    auth.$state.redirect = to.fullPath
    return '/login'
  }
  editorReady ||= import('./editor.js').then(({ install }) => install(app))
  await editorReady
})
router.beforeResolve(async to => {
  const view = to.matched.at(-1)?.components.default
  if (view?.asyncData) {
    to.meta.initial = await view.asyncData({ app: { $axios: api }, params: to.params })
  }
})
router.onError(() => {
  const message = document.createElement('p')
  message.textContent = 'This page could not be loaded. Please reload to try again.'
  document.getElementById('app').replaceChildren(message)
})
app.use(router)
router.isReady().then(() => app.mount('#app')).catch(() => {})
