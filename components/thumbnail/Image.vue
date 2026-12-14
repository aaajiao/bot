<template>
  <img :src="source" @load="onLoad">
</template>

<script>
  export default {
    props: ['source', 'dW', 'dH'],
    emits: ['aspectUpdate'],
    methods: {
      onLoad ({ target }) {
        if (target.naturalHeight) this.$emit('aspectUpdate', target.naturalWidth / target.naturalHeight)
      }
    }
  }
</script>

<style scoped>
  img {
    object-fit: fill;
    width: 100% !important;
  }
</style>
