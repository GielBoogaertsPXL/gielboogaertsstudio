<script setup>
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { getMediaDimensions } from '@/utils/mediaDimensions'
import { useTransitionStore } from '@/stores/useTransitionStore'
import { useHeroStore } from '@/stores/useHeroStore'

const transitionStore = useTransitionStore()
const heroStore = useHeroStore()

const slides = [
  '/images/photography/madeira_1.webp',
  '/images/photography/norway_1.webp',
  '/images/photography/norway_2.webp',
  '/images/photography/norway_3.webp'
]

const sectionEl = ref(null)
const headingEl = ref(null)

const progress = ref(0)
const headingVisible = ref(false)

const scrollDelay = 0.5
const scrollEndDelay = 0.5

const animationActive = ref(false)

let headingObserver
let sectionObserver
let frameId = null

let sectionInRange = false
let listening = false
let disposed = false

function handleScroll() {
  if (!sectionEl.value) return

  const rect = sectionEl.value.getBoundingClientRect()
  const viewportHeight = window.innerHeight

  const delay = viewportHeight * scrollDelay
  const scrollDistance = viewportHeight * (slides.length - 1)

  progress.value = Math.max(
      0,
      Math.min(1, (-rect.top - delay) / scrollDistance)
  )
}

function scheduleScrollUpdate() {
  if (
      frameId !== null ||
      !animationActive.value ||
      disposed
  ) return

  frameId = requestAnimationFrame(() => {
    frameId = null

    if (!animationActive.value || disposed) return

    handleScroll()
  })
}

function startScrollTracking() {
  if (listening || disposed) return

  listening = true

  window.addEventListener(
      'scroll',
      scheduleScrollUpdate,
      { passive: true }
  )
}

function stopScrollTracking() {
  window.removeEventListener(
      'scroll',
      scheduleScrollUpdate
  )

  listening = false

  if (frameId !== null) {
    cancelAnimationFrame(frameId)
    frameId = null
  }
}

function updateAnimationState() {
  if (disposed) return

  const shouldAnimate =
      sectionInRange &&
      !document.hidden &&
      transitionStore.phase !== 'cover' &&
      heroStore.tagIntroFinished

  animationActive.value = shouldAnimate

  if (shouldAnimate) {
    startScrollTracking()
    scheduleScrollUpdate()
  } else {
    stopScrollTracking()
  }
}

function handleResize() {
  if (animationActive.value) {
    scheduleScrollUpdate()
  }
}

function getTranslateX(index) {
  if (index === 0) return 0

  const slideProgress = progress.value * (slides.length - 1)

  return Math.max(
      0,
      Math.min(100, (index - slideProgress) * 100)
  )
}


onMounted(() => {
  // Initialize the correct scroll position
  handleScroll()

  // Activate tracking shortly before the section
  // enters the viewport
  sectionObserver = new IntersectionObserver(
      ([entry]) => {
        sectionInRange = entry.isIntersecting

        updateAnimationState()
      },
      {
        rootMargin: '200px 0px',
        threshold: 0
      }
  )

  if (sectionEl.value) {
    sectionObserver.observe(sectionEl.value)
  }

  // Preserve the existing heading reveal
  headingObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          headingVisible.value = true

          headingObserver.disconnect()
        }
      },
      {
        threshold: 0.15
      }
  )

  if (headingEl.value) {
    headingObserver.observe(headingEl.value)
  }

  window.addEventListener(
      'resize',
      handleResize
  )

  document.addEventListener(
      'visibilitychange',
      updateAnimationState
  )
})

watch(
    [
      () => transitionStore.phase,
      () => heroStore.tagIntroFinished
    ],
    updateAnimationState,
    { flush: 'post' }
)

onUnmounted(() => {
  disposed = true

  stopScrollTracking()

  window.removeEventListener(
      'resize',
      handleResize
  )

  document.removeEventListener(
      'visibilitychange',
      updateAnimationState
  )

  sectionObserver?.disconnect()
  headingObserver?.disconnect()
})
</script>

<template>
  <section>
    <h2
        ref="headingEl"
        :class="{ visible: headingVisible }"
    >
      {{ t('home.photography') }}
    </h2>

    <div
        ref="sectionEl"
        class="scroll-area"
        :class="{ 'animation-active': animationActive }"
    >
      <div class="sticky">
        <div class="images">
          <div
              v-for="(src, index) in slides"
              :key="src"
              class="slide"
              :style="{
              transform: `translateX(${getTranslateX(index)}%)`,
              zIndex: index
            }"
          >
            <img
                :src="src"
                alt=""
                v-bind="getMediaDimensions(src)"
                loading="lazy"
                decoding="async"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
section {
  position: relative;
  margin-top: 400px;
}

.scroll-area {
  position: relative;
  height: calc(
      (v-bind('slides.length')
      + v-bind(scrollDelay)
      + v-bind(scrollEndDelay)) * 100vh
  );
}

.sticky {
  position: sticky;
  top: 0;
  height: 100vh;
  width: 100%;
  overflow: hidden;
}

.images {
  position: relative;
  width: 100%;
  height: 100%;
}

.slide {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.animation-active .slide:not(:first-child) {
  will-change: transform;
}

.slide img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* HEADING ANIMATION */

h2 {
  line-height: 0.9;
  font-size: 7vw;
  padding-left: 1rem;
  margin-bottom: 1rem;

  opacity: 0;
  transform: translateY(20px);

  transition:
      opacity 0.8s ease,
      transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

h2.visible {
  opacity: 1;
  transform: translateY(0);
}

@media (prefers-reduced-motion: reduce) {
  h2 {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>