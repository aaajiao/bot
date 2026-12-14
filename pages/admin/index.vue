<template>
  <div>
    <div class="projects">
      <div class="columns is-multiline">
        <div class="column is-half-mobile is-one-third">
          <button id="add-button"
                  type="button"
                  aria-label="添加项目"
                  class="button is-medium is-primary is-outlined"
                  @click="addProject">
            <span class="icon is-small">
              <fa-icon :icon="faPlus"/>
            </span>
          </button>
        </div>
        <div v-for="project in visibleProjects"
             :key="project._id"
             class="column is-half-mobile is-one-third">
          <div class="card">
            <header class="card-header drag-handler">
              <div class="card-header-title">
                <a target="_blank"
                   rel="noopener"
                   :href="project.adminUrl">
                  {{ project.title }} - [素材: {{ project.itemsCount }}]
                </a>
              </div>
            </header>
            <div class="card-content">
              <div class="field">
                <div class="control">
                  <input class="input is-primary"
                         type="text"
                         placeholder="Primary input"
                         @keyup.enter="save(project)"
                         v-model="project.title">
                </div>
              </div>
              <div class="field is-horizontal">
                <div class="field-label is-small">
                  <label class="label">W</label>
                </div>
                <div class="field-body">
                  <div class="field is-small">
                    <p class="control">
                      <input class="input"
                             type="number"
                             placeholder="w"
                             v-model="project.width">
                    </p>
                  </div>
                  <div class="field-label is-small">
                    <label class="label">H</label>
                  </div>
                  <div class="field is-small">
                    <p class="control">
                      <input class="input"
                             type="number"
                             placeholder="h"
                             v-model="project.height">
                    </p>
                  </div>
                </div>
              </div>
              <div class="field is-horizontal">
                <div class="field-label is-small">
                  <label class="label">M</label>
                </div>
                <div class="field-body">
                  <div class="field is-small">
                    <p class="control">
                      <input class="input"
                             type="number"
                             placeholder="m"
                             v-model="project.eTimeMin">
                    </p>
                  </div>
                  <div class="field-label is-small">
                    <label class="label">S</label>
                  </div>
                  <div class="field is-small">
                    <p class="control">
                      <input class="input"
                             type="number"
                             placeholder="s"
                             v-model="project.eTimeSec">
                    </p>
                  </div>
                </div>
              </div>
              <div class="field is-horizontal">
                <div class="field-label is-small">
                  <label class="label">LINK</label>
                </div>
                <div class="field-body">
                  <div class="field is-small">
                    <p class="control">
                      <input class="input"
                             type="text"
                             placeholder="http://"
                             v-model="project.link">
                    </p>
                  </div>
                </div>
              </div>
              <time datetime="">创建: {{ project.creatFormatted }}</time>
              <time datetime="">更新: {{ project.updateFormatted }}</time>
              <button type="button"
                      class="color-picker"
                      aria-label="背景颜色"
                      :aria-expanded="project.showpicker"
                      :style="{ backgroundColor: project.color.hex }"
                      @click="project.showpicker = !project.showpicker"></button>
              <ChromePicker v-if="project.showpicker"
                            class="project-picker"
                            :formats="['hex', 'rgb', 'hsl']"
                            :model-value="project.color.hex8 || project.color.hex"
                            @update:model-value="setColor(project, $event)"
                            @keydown.esc="project.showpicker = false"/>
            </div>
            <footer class="card-footer">
              <a href="#"
                 class="card-footer-item"
                 @click.prevent="save(project)">保存</a>
              <a target="_blank"
                 rel="noopener"
                 :href="project.adminUrl"
                 class="card-footer-item">编辑</a>
              <a href="#"
                 class="card-footer-item has-text-danger"
                 @click.prevent="removeProject(project)">删除</a>
            </footer>
          </div>
        </div>
      </div>
    </div>
    <nav v-if="pageCount > 1" class="pagination is-right" aria-label="项目分页">
      <ul class="pagination-list">
        <li>
          <button type="button" class="pagination-previous" aria-label="上一页"
                  :disabled="page === 1" @click="page--">&lt;</button>
        </li>
        <li v-for="number in pageNumbers" :key="number">
          <button type="button" class="pagination-link"
                  :class="{ 'is-current': page === number }"
                  :aria-current="page === number ? 'page' : undefined"
                  @click="page = number">{{ number }}</button>
        </li>
        <li>
          <button type="button" class="pagination-next" aria-label="下一页"
                  :disabled="page === pageCount" @click="page++">&gt;</button>
        </li>
      </ul>
    </nav>
  </div>
</template>
<style scoped>
input[type=number]::-webkit-inner-spin-button,
input[type=number]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.projects .card, .projects #add-button {
  margin: 40px;
}

.projects .card {
  overflow: visible;
}

.project-picker {
  position: absolute;
  left: 50px;
  bottom: 3.5rem;
  z-index: 1;
}

.color-picker {
  display: block;
  cursor: pointer;
  padding: 0;
  border: solid 1px black;
  margin-top: 10px;
  width: 20px;
  height: 20px;
}

.field.is-horizontal {
  display: inline-flex;
  align-items: center;
}

.field-label {
  text-align: left;
  margin-right: 0.25rem;
}

.input {
  font-size: 0.5rem;
}

.pagination {
  margin: 80px 40px 0;
}

time {
  display: block;
  font-size: 0.5rem;
}
</style>
<script>
import { ChromePicker, tinycolor } from 'vue-color'
import 'vue-color/style.css'
import { faPlus } from '@fortawesome/free-solid-svg-icons'

const pageSize = 8

export default {
  components: { ChromePicker },
  async asyncData ({ app, params }) {
    let { data } = await app.$axios.post('/api/project')
    for (let i = 0; i < data.length; i++) {
      data[i].showpicker = false
      if (data[i].color === undefined) {
        data[i].color = {
          hex: '#FFFFFF'
        }
      } else {
        data[i].color = {
          hex: data[i].color
        }
      }
      if (!data[i].itemsCount) {
        data[i].itemsCount = 0
      }
      if (data[i].endTime) {
        data[i].eTimeSec = Math.round(data[i].endTime / 1000) % 60
        data[i].eTimeMin = (Math.round(data[i].endTime / 1000) - data[i].eTimeSec) / 60
      } else {
        data[i].eTimeSec = 0
        data[i].eTimeMin = 0
      }
    }
    return { projects: data }
  },
  computed: {
    faPlus () { return faPlus },
    visibleProjects () {
      const start = (this.page - 1) * pageSize
      return this.projects.slice(start, start + pageSize)
    },
    pageCount () {
      return Math.max(1, Math.ceil(this.projects.length / pageSize))
    },
    pageNumbers () {
      const first = Math.min(this.page, this.pageCount - 1)
      return [first, first + 1]
    }
  },
  data () {
    return { page: 1 }
  },
  methods: {
    setColor (project, value) {
      // The picker supports alpha, but the original project API saves RGB hex.
      const color = tinycolor(value)
      project.color = {
        hex: color.toHexString().toUpperCase(),
        hex8: color.toHex8String().toUpperCase()
      }
    },
    async save (project) {
      try {
        await this.$axios.post(project.url_update, {
          title: project.title,
          color: project.color.hex,
          width: project.width,
          height: project.height,
          endTime: (Number(project.eTimeMin) * 60 + Number(project.eTimeSec)) * 1000,
          link: project.link
        })
      } catch {
        this.$swal({ title: '保存失败', icon: 'error' })
      }
    },
    async addProject () {
      try {
        const { data } = await this.$axios.post('/api/project/create', {})
        data.color = { hex: data.color || '#FFFFFF' }
        data.showpicker = false
        data.itemsCount = 0
        const seconds = Math.round(data.endTime / 1000) || 0
        data.eTimeMin = Math.floor(seconds / 60)
        data.eTimeSec = seconds % 60
        this.projects.push(data)
        this.page = this.pageCount
      } catch {
        this.$swal({ title: '创建失败', icon: 'error' })
      }
    },
    async removeProject (project) {
      const result = await this.$swal({
        title: '确认删除?',
        icon: 'warning',
        showCancelButton: true,
        cancelButtonText: '取消',
        confirmButtonText: '确认'
      })
      if (!result.value) return
      try {
        const { data } = await this.$axios.post(project.url_delete)
        const index = this.projects.indexOf(project)
        if (data.success && index !== -1) {
          this.projects.splice(index, 1)
          this.page = Math.min(this.page, this.pageCount)
        }
      } catch {
        this.$swal({ title: '删除失败', icon: 'error' })
      }
    }
  }
}
</script>
