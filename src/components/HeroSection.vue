<script setup>
import {
  ref,
  onMounted,
  onUnmounted,
  useTemplateRef,
  watch,
  nextTick
} from 'vue'
import { getMediaDimensions } from '@/utils/mediaDimensions'
import { useHeroStore } from '@/stores/useHeroStore'

const heroStore = useHeroStore()

const slides = [
  '/images/typeinterplay/TIP_hero.webp',
  '/images/phoneticalphabet/PAA_hero.webp',
  '/images/hybridpublishing/HP_hero.webp',
  '/images/microtype/MT_hero.webp',
]

const introSlides = [...slides].reverse()

const imagesEl = useTemplateRef('images')
const introEl = useTemplateRef('intro')

const introActive = ref(!heroStore.introPlayed)
const introStarted = ref(false)
const imagesReady = ref(false)

let centerObserver
let topObserver
let disposed = false
let imageTimeoutId

const maxImageWait = 4000


/* IMAGE LOADING */

async function waitForImages() {
  await nextTick()

  if (!introEl.value || disposed) return

  const images = Array.from(
      introEl.value.querySelectorAll('img')
  )

  const result = await Promise.race([
    Promise.all(
        images.map(img => img.decode())
    )
        .then(() => 'ready')
        .catch(() => 'error'),

    new Promise(resolve => {
      imageTimeoutId = setTimeout(() => {
        resolve('timeout')
      }, maxImageWait)
    })
  ])

  clearTimeout(imageTimeoutId)

  if (disposed || !introActive.value) return

  if (result !== 'ready') {
    finishIntro()
    return
  }

  imagesReady.value = true
}

/* SCROLL OBSERVERS */

function initObservers() {
  if (!imagesEl.value || disposed) return

  centerObserver = new IntersectionObserver(
      ([entry]) => {
        heroStore.isOnHeroCenter = entry.isIntersecting
      },
      {
        threshold: 0,
        rootMargin: '-50% 0px -50% 0px'
      }
  )

  centerObserver.observe(imagesEl.value)

  topObserver = new IntersectionObserver(
      ([entry]) => {
        heroStore.isOnHeroTop = entry.isIntersecting
      },
      {
        threshold: 0,
        rootMargin: '0px 0px -95% 0px'
      }
  )

  topObserver.observe(imagesEl.value)
}


/* FINISH INTRO */

function finishIntro() {
  if (!introActive.value || disposed) return

  heroStore.introPlayed = true
  introActive.value = false

  initObservers()
}


/* START INTRO */

watch(
    [
      () => heroStore.tagIntroFinished,
      imagesReady
    ],
    async ([tagFinished, ready]) => {

      if (
          !tagFinished ||
          !ready ||
          !introActive.value ||
          introStarted.value ||
          disposed
      ) return

      await nextTick()

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {

          if (disposed || !introActive.value) return

          introStarted.value = true

        })
      })
    },
    { flush: 'post' }
)


/* MOUNT */

onMounted(() => {

  if (heroStore.introPlayed) {
    introActive.value = false
    initObservers()
    return
  }

  if (
      window.matchMedia(
          '(prefers-reduced-motion: reduce)'
      ).matches
  ) {
    finishIntro()
    return
  }

  waitForImages()
})


/* CLEANUP */

onUnmounted(() => {
  disposed = true

  clearTimeout(imageTimeoutId)

  centerObserver?.disconnect()
  topObserver?.disconnect()

  heroStore.isOnHeroCenter = false
  heroStore.isOnHeroTop = false
})
</script>

<template>
  <section>

    <!-- INTRO ANIMATION -->

    <div
        v-if="introActive"
        ref="intro"
        class="intro"
        :class="{ started: introStarted }"
        aria-hidden="true"
    >
      <div
          v-for="(src, index) in introSlides"
          :key="index"
          class="intro-slide"
          :style="{
            '--index': index,
            zIndex: index
          }"
          @animationend.self="
            index === introSlides.length - 1 && finishIntro()
          "
      >
        <img
            :src="src"
            alt=""
            loading="eager"
            v-bind="getMediaDimensions(src)"
        />
      </div>
    </div>

    <!-- NORMAL SCROLLING IMAGES -->

    <div
        ref="images"
        class="images"
        :class="{ 'intro-active': introActive }"
    >
      <div
          v-for="(src, index) in slides"
          :key="src"
          class="slide"
      >
        <img
            :src="src"
            alt=""
            loading="eager"
            :fetchpriority="index === 0 ? 'high' : 'auto'"
            v-bind="getMediaDimensions(src)"
        />
      </div>
    </div>

  </section>
</template>

<style scoped>

section {
  position: relative;
  height: calc(v-bind('slides.length') * 100vh);
}


/* INTRO */

.intro {
  position: fixed;
  inset: 0;
  overflow: hidden;
  z-index: 10;
  pointer-events: none;
}

.intro-slide {
  position: absolute;
  inset: 0;
  transform: translateY(100%);
}

.intro.started .intro-slide {
  animation: slide-up 0.70s
  cubic-bezier(0.22, 1, 0.36, 1) both;

  animation-delay: calc(var(--index) * 0.15s);
}

.intro-slide img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@keyframes slide-up {
  from {
    transform: translateY(100%);
  }

  to {
    transform: translateY(0);
  }
}


/* NORMAL SCROLLING */

.images {
  position: absolute;
  inset: 0;
}

.images.intro-active {
  visibility: hidden;
}

.slide {
  position: sticky;
  top: 0;
  height: 100vh;
  width: 100%;
  overflow: hidden;
}

.slide img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

</style>