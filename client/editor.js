import Swal from 'sweetalert2'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faAngleDown, faUpload } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

export function install (app) {
  library.add(faAngleDown, faUpload)
  app.component('fa', FontAwesomeIcon)
  app.component('fa-icon', FontAwesomeIcon)
  app.config.globalProperties.$swal = options => Swal.fire(options)
}
