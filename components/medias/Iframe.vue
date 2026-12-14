<template>
  <div class="wrapper"
       :style="{left: option.x+'px', top: option.y+'px', height: option.height +'px', visibility: show?'visible':'hidden','z-index':option.zIndex}">
    <iframe :sandbox="frameSandbox(src)"
            ref="frame"
            :id="option.id"
            :style="styleObj"
            :srcdoc="inlineDocument"
            :src="src">
    </iframe>
  </div>
</template>

<script>
  import terrainHTML from '~/static/archive-embeds/limited-landscape.html?raw'
  import Media from '~/components/AbstractMedia.vue'
  import { frameSource, frameSandbox, landscapeSource } from '~/client/artwork-embeds.mjs'

  export default {
    extends: Media,
    methods: { frameSandbox },
    watch: {
      show (visible) {
        if (!visible && this.src === landscapeSource) {
          // A sandboxed frame has an opaque origin. Send only the stop signal.
          this.$refs.frame.contentWindow?.postMessage('bot:landscape-ended', '*')
        }
      }
    },
    computed: {
      src () {
        return frameSource(this.option)
      },
      inlineDocument () {
        // Start drawing before the media downloads can queue the iframe request.
        // The archive URL remains the fallback for browsers without srcdoc.
        return this.src === landscapeSource ? terrainHTML : undefined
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