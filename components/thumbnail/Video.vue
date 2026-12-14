<template>
  <video controls preload="metadata"
         @loadedmetadata="onMetadata"
         :src="source"></video>
</template>

<script>
  export default {
    props: ['source', 'dW', 'dH'],
    emits: ['aspectUpdate', 'durationUpdate'],
    methods: {
      onMetadata ({ target }) {
        if (target.videoHeight) this.$emit('aspectUpdate', target.videoWidth / target.videoHeight)
        this.$emit('durationUpdate', Math.floor(target.duration * 1000))
      }
    }
  }
</script>

<style scoped>
  video {
    width: 100% !important;
    object-fit: fill;
  }
</style>
