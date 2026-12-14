<template>
  <audio controls preload="metadata"
         @loadedmetadata="onMetadata"
         :src="source||'#'"
         type="audio/mpeg"></audio>
</template>

<script>
  export default {
    props: ['source', 'dW', 'dH'],
    emits: ['durationUpdate'],
    methods: {
      onMetadata ({ target }) {
        this.$emit('durationUpdate', Math.floor(target.duration * 1000))
      }
    }
  }
</script>

<style scoped>
  audio {
    width: 100% !important;
  }
</style>
