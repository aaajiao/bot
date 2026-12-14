<template>
  <div id="stage"
       @mousedown.left.stop.prevent="cleanAllSelected">
    <div class="bg"
         :style="{width:width+'px', height:height+'px'}"></div>
    <div class="field is-grouped">
      <p class="control">
        <button id="add-button"
                type="button"
                aria-label="添加元件"
                class="button is-medium is-primary is-outlined"
                @mousedown.stop
                @click="addItem">
          <span class="icon is-small">
            <fa-icon :icon="icons.faPlus"/>
          </span>
        </button>
      </p>
      <p class="control">
        <button id="save-all-button"
                type="button"
                aria-label="保存全部"
                :disabled="savingAll"
                class="button is-medium is-danger is-outlined"
                @mousedown.stop
                @click="saveAll">
          <span class="icon is-small">
            <fa-icon :icon="icons.faSave"/>
          </span>
        </button>
      </p>
      <p class="control">
        <a id="preview"
           target="_blank"
           rel="noopener"
           aria-label="预览"
           :href="'/'+project_id"
           class="button is-medium is-primary is-outlined">
            <span class="icon is-small">
              <fa-icon :icon="icons.faEye"/>
            </span>
        </a>
      </p>
    </div>

    <item v-for="(item, index) in items"
          ref="container"
          :itemData="item"
          :pId="project_id"
          :key="item.TUID"
          :index="index"
          :selectedIdx="selectedIdx"
          @select="onSelect"
          @removeItem="removeItem(item)"
          @markAsOld="item.new = false"
          @updateItemData="updateItemData"
          @updateItemTime="updateItemTime"
    ></item>

    <aside v-show="selectedIdx === null && items.length"
           class="menu"
           @mousedown.left.stop>
      <p class="menu-label">
        元件列表
      </p>
      <ul ref="itemList" class="menu-list item-list">
        <li class="item"
            v-for="item in items"
            v-show="!item.new"
            :key="item.TUID">
          <div class="field is-horizontal">
            <div class="field-label is-small">
              <button type="button"
                      class="visibility icon is-small"
                      :aria-label="item.show ? '隐藏元件' : '显示元件'"
                      @click="item.show = !item.show">
                <fa-icon :icon="item.show ? icons.faEye : icons.faEyeSlash"/>
              </button>
            </div>
            <div class="field-label is-small">
              <label class="label">{{ item.TUID }}</label>
            </div>
            <div v-if="item.startTime !== undefined"
                 class="field-label is-small">
              <label class="label">S</label>
            </div>
            <div v-if="item.startTime !== undefined"
                 class="field-body">
              <div class="field">
                <p class="control">
                  <input class="input is-small"
                         type="number"
                         v-model="item.sTimeMin">
                </p>
              </div>
              <div class="field">
                <p class="control">
                  <input class="input is-small"
                         type="number"
                         v-model="item.sTimeSec">
                </p>
              </div>
            </div>
            <div v-if="item.type!=='video' && item.type!=='audio'"
                 class="field-label is-small">
              <label class="label">E</label>
            </div>
            <div v-if="item.type!=='video' && item.type!=='audio'"
                 class="field-body">
              <div class="field">
                <p class="control">
                  <input class="input is-small"
                         type="number"
                         v-model="item.eTimeMin">
                </p>
              </div>
              <div class="field">
                <p class="control">
                  <input class="input is-small"
                         type="number"
                         v-model="item.eTimeSec">
                </p>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </aside>
  </div>
</template>

<script>
import Sortable from 'sortablejs'
import Item from '../../components/Item.vue'
import { faEye, faEyeSlash, faPlus } from '@fortawesome/free-solid-svg-icons'
import { faSave } from '@fortawesome/free-regular-svg-icons'

const alphArr = [
  '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
]

function convertInt2Alph (i) {
  let temp = i
  let str  = ''
  if (temp === 0) return '0'
  while (temp > 0) {
    let x = temp % 62
    temp  = Math.floor(temp / 62)
    str   = alphArr[x] + str
  }
  return str
}

function genTUID (items) {
  let result = ''
  let tIdx   = items.length
  while (!result) {
    let temp  = convertInt2Alph(tIdx++)
    let match = false
    for (let i = 0; i < items.length; i++) {
      if (!items[i].TUID) throw Error('TUID is not exist')
      if (items[i].TUID === temp) {
        match = true
        break
      }
    }
    if (!match) {
      result = temp
    }
  }
  return result
}

export default {
  components: {
    Item
  },
  async asyncData ({ app, params }) {
    let { data } = await app.$axios.post(`/api/project/${params.id}`)

    for (let i = 0; i < data.items.length; i++) {
      let sTimeSec           = Math.round(data.items[i].startTime / 1000) % 60
      let sTimeMin           = (Math.round(data.items[i].startTime / 1000) - sTimeSec) / 60
      let eTimeSec           = Math.round(data.items[i].endTime / 1000) % 60
      let eTimeMin           = (Math.round(data.items[i].endTime / 1000) - eTimeSec) / 60
      data.items[i].sTimeSec = sTimeSec
      data.items[i].sTimeMin = sTimeMin
      data.items[i].eTimeSec = eTimeSec
      data.items[i].eTimeMin = eTimeMin
      data.items[i].show     = true
    }
    return { project_id: params.id, items: data.items, width: data.width, height: data.height }
  },
  mounted () {
    this.sortable = Sortable.create(this.$refs.itemList, {
      draggable: 'li.item',
      filter: 'input, button',
      preventOnFilter: false,
      onUpdate: this.reorder
    })
    window.addEventListener('keyup', this.onKeyUp)
  },
  beforeUnmount () {
    this.sortable.destroy()
    window.removeEventListener('keyup', this.onKeyUp)
  },
  data: function () {
    return {
      selectedIdx: null,
      savingAll: false
    }
  },
  computed: {
    icons () {
      return { faEye, faEyeSlash, faPlus, faSave }
    }
  },
  methods: {
    onKeyUp (event) {
      if (event.key === 'Escape') this.cleanAllSelected()
    },
    reorder ({ item, from, oldIndex, newIndex }) {
      // Restore the old DOM order before Vue reconciles the keyed rows.
      item.remove()
      from.insertBefore(item, from.children[oldIndex] || null)
      const [moved] = this.items.splice(oldIndex, 1)
      this.items.splice(newIndex, 0, moved)
      this.items.forEach((entry, index) => {
        entry.zIndex = 9999 - index
      })
    },
    updateItemTime: function (tag, val, idx) {
      switch (tag) {
        case 'sMin':
          this.items[idx].sTimeMin = parseInt(val)
          break
        case 'sSec':
          this.items[idx].sTimeSec = parseInt(val)
          break
        case 'eMin':
          this.items[idx].eTimeMin = parseInt(val)
          break
        case 'eSec':
          this.items[idx].eTimeSec = parseInt(val)
          break
      }
    },
    onSelect: function (index) {
      this.selectedIdx = index
    },
    updateItemData: function (index, data) {
      // Keep local timing controls and the mounted uploader after creation.
      Object.assign(this.items[index], data, { new: false })
    },
    addItem () {
      this.items.push({
        TUID: genTUID(this.items),
        new: true,
        show: true,
        sTimeMin: 0,
        sTimeSec: 0,
        eTimeMin: 0,
        eTimeSec: 0,
        zIndex: 9999 - this.items.length
      })
    },
    async removeItem (item) {
      if (!item.new) {
        try {
          const { data } = await this.$axios.post(item.url_delete)
          if (!data.success) return
        } catch {
          this.$swal({ title: '删除失败', icon: 'error' })
          return
        }
      }
      const index = this.items.indexOf(item)
      if (index === -1) return
      this.items.splice(index, 1)
      if (this.selectedIdx === index) this.cleanAllSelected()
      else if (this.selectedIdx > index) this.selectedIdx--
    },
    async saveAll () {
      if (this.savingAll) return
      this.savingAll = true
      try {
        const results = await Promise.allSettled((this.$refs.container || []).map(item => item.save()))
        if (results.some(result => result.status === 'rejected')) {
          this.$swal({ title: '部分元件保存失败', icon: 'error' })
        }
      } finally {
        this.savingAll = false
      }
    },
    cleanAllSelected () {
      this.selectedIdx = null
    }
  }
}
</script>

<style scoped>
#stage {
  position: fixed;
  inset: 0;
  overflow: hidden;
  width: 100vw;
  height: 100vh;
}

#stage :deep(.dropdown) {
  z-index: 99999;
}

.bg {
  position: absolute;
  top: 0;
  left: 0;
  background: black;
}

.menu {
  padding: 0.5rem 0;
  max-height: calc(100vh - 80px);
  overflow-y: auto;
  border-radius: 3px;
  box-shadow: 0 2px 3px rgba(10, 10, 10, 0.1), 0 0 0 1px rgba(10, 10, 10, 0.1);
  position: absolute;
  right: 40px;
  top: 40px;
  background: white;
  z-index: 99999;
}

.menu .menu-label {
  font-size: 1rem;
  font-weight: 400;
  min-width: 8rem;
  text-align: center;
}

.menu-list li {
  padding: 0.2rem 1rem;
  cursor: grab;
}

.visibility {
  border: none;
  padding: 0;
  color: inherit;
  background: transparent;
  cursor: pointer;
}

.menu-list li:hover {
  background: gainsboro;
}

.menu-list li input {
  width: 2rem;
  min-width: 2rem;
}

.menu-list li .label {
  width: unset;
}

.menu-list li .field-label.is-small {
  margin-left: 0.5rem;
  margin-right: 0.2rem;
  vertical-align: middle;
}

.menu-list li .field-body > .field:not(:last-child) {
  margin-right: 0.25rem;
}

.is-grouped {
  position: absolute;
  left: 40px;
  top: 40px;
  z-index: 99999;
}

.field.is-horizontal {
  display: inline-flex;
}

.button.is-danger.is-outlined, .button.is-primary.is-outlined {
  background-color: white;
}
</style>
