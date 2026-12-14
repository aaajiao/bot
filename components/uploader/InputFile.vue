<template>
  <label class="file-label">
    <input
      class="file-input"
      type="file"
      :name="name"
      :id="inputId || name"
      :accept="accept"
      @change="change"
      :webkitdirectory="directory || undefined"
      :directory="directory || undefined"
      :multiple="multiple"
    />
    <span class="file-cta">
      <span class="file-icon">
        <fa-icon :icon="faUpload"/>
      </span>
      <span class="file-label">
        Choose a file…
      </span>
    </span>
  </label>
</template>
<script>
import { faUpload } from '@fortawesome/free-solid-svg-icons'

export default {
  props: ['name', 'inputId', 'accept', 'directory', 'multiple'],
  emits: ['select'],
  computed: {
    faUpload: () => faUpload
  },
  methods: {
    change (event) {
      this.$emit('select', event.target)
      // Allow the same file to be picked again without recreating the component.
      event.target.value = ''
    }
  }
}
</script>
