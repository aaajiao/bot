<template>
  <div class="wrapper"
       :style="{left: option.x+'px', top: option.y+'px', height: option.height +'px', visibility: show?'visible':'hidden','z-index':option.zIndex}">
    <iframe :sandbox="frameSandbox(src)"
            @load="onFrameLoad"
            :id="option.id"
            :style="styleObj"
            :src="src">
    </iframe>
  </div>
</template>

<script>
  import Media from '~/components/AbstractMedia.vue'
  import { frameSource, frameSandbox, needsTerrainTimer } from '~/client/artwork-embeds.mjs'

  export default {
    extends: Media,
    methods: {
      frameSandbox,
      onFrameLoad ({ target }) {
        if (!needsTerrainTimer(this.option, navigator.vendor)) return
        // WebKit can defer the child’s 10 s meta refresh until the parent’s
        // media finish loading. Every native load cancels the pending fallback.
        clearTimeout(this.terrainTimer)
        this.terrainTimer = setTimeout(() => {
          if (this.show && target.isConnected && target.src === this.option.link) {
            target.contentWindow.location.replace(target.src)
          }
        }, 10750)
      }
    },
    watch: {
      show (visible) {
        if (!visible) clearTimeout(this.terrainTimer)
      }
    },
    beforeUnmount () {
      clearTimeout(this.terrainTimer)
    },
    computed: {
      src () {
        return frameSource(this.option)
      },
      styleObj: function () {
        let ratio = this.option.width / 1000
        return {
          'background': '#fff',
          'overflow': 'auto',
          'transform': `scale(${ratio})`,
          '-moz-transform': `scale(${ratio})`,
          '-o-transform': `scale(${ratio})`,
          '-webkit-transform': `scale(${ratio})`
        }
      }
    }
  }
</script>

<style scoped>
  .wrapper {
    position: absolute;
    padding: 0;
    overflow: hidden;
  }

  iframe {
    width: 1000px;
    height: 2000px;
    border: 0;
    transform-origin: 0 0;
    -moz-transform-origin: 0 0;
    -o-transform-origin: 0 0;
    -webkit-transform-origin: 0 0;
  }
</style>