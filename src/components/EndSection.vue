
<script setup>
import {
  ref,
  watch,
  onMounted,
  onUnmounted
} from 'vue'

import { useI18n } from 'vue-i18n'
import { getMediaDimensions } from '@/utils/mediaDimensions'
import { useTransitionStore } from '@/stores/useTransitionStore'
import { useHeroStore } from '@/stores/useHeroStore'

const { t } = useI18n()

const transitionStore = useTransitionStore()
const heroStore = useHeroStore()

const slides = [
  '/images/typeinterplay/TIP_hero.webp',
  '/images/phoneticalphabet/PAA_hero.webp',
  '/images/hybridpublishing/HP_hero.webp',
  '/images/jumbledscript/JS_hero.webp',
  '/images/microtype/MT_hero.webp'
]

const sentenceEl = ref(null)
const imagesEl = ref(null)

const currentIndex = ref(0)
const visible = ref(false)

const animationRunning = ref(false)

const intervalDuration = 475

let intervalId = null
let revealObserver
let playbackObserver
let motionQuery

let inViewport = false
let disposed = false
let decoding = false
let animationVersion = 0

function canAnimate() {
  return (
      !disposed &&
      inViewport &&
      !document.hidden &&
      !motionQuery?.matches &&
      transitionStore.phase !== 'cover' &&
      heroStore.tagIntroFinished
  )
}

async function advanceSlide() {
  if (
      !canAnimate() ||
      decoding ||
      !imagesEl.value
  ) return

  const nextIndex =
      (currentIndex.value + 1) % slides.length

  const images =
      imagesEl.value.querySelectorAll('img')

  const nextImage = images[nextIndex]

  if (!nextImage) return

  // Keep the current image visible until
  // the next image has been decoded.
  const version = animationVersion

  decoding = true

  try {
    await nextImage.decode()

    if (
        !canAnimate() ||
        version !== animationVersion
    ) return

    currentIndex.value = nextIndex

  } catch {
    // Keep the current image visible
    // if the next image cannot be decoded.
  } finally {
    decoding = false
  }
}

function startAnimation() {
  if (
      intervalId !== null ||
      !canAnimate()
  ) return

  animationRunning.value = true

  intervalId = setInterval(
      advanceSlide,
      intervalDuration
  )
}

function stopAnimation() {
  animationVersion++

  if (intervalId !== null) {
    clearInterval(intervalId)
    intervalId = null
  }

  animationRunning.value = false
}

function updateAnimationState() {
  if (canAnimate()) {
    startAnimation()
  } else {
    stopAnimation()
  }
}

watch(
    [
      () => transitionStore.phase,
      () => heroStore.tagIntroFinished
    ],
    updateAnimationState,
    { flush: 'post' }
)

onMounted(() => {
  motionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
  )

  // One-time text reveal
  revealObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          visible.value = true
          revealObserver.disconnect()
        }
      },
      {
        threshold: 0.25
      }
  )

  if (sentenceEl.value) {
    revealObserver.observe(sentenceEl.value)
  }

  // Continuous visibility tracking
  playbackObserver = new IntersectionObserver(
      ([entry]) => {
        inViewport =
            entry.isIntersecting &&
            entry.intersectionRatio >= 0.1

        updateAnimationState()
      },
      {
        threshold: 0.1
      }
  )

  if (imagesEl.value) {
    playbackObserver.observe(imagesEl.value)
  }

  document.addEventListener(
      'visibilitychange',
      updateAnimationState
  )

  motionQuery.addEventListener(
      'change',
      updateAnimationState
  )
})

onUnmounted(() => {
  disposed = true

  stopAnimation()

  revealObserver?.disconnect()
  playbackObserver?.disconnect()

  document.removeEventListener(
      'visibilitychange',
      updateAnimationState
  )

  motionQuery?.removeEventListener(
      'change',
      updateAnimationState
  )
})
</script>


<template>
  <section>
    <div
        ref="sentenceEl"
        class="sentence"
        :class="{ visible }"
    >
      <span class="reveal first-part">
        {{ t('home.contact.firstPart') }}
      </span>

      <div
          ref="imagesEl"
          class="images"
          :class="{ 'animation-running': animationRunning }"
      >
        <img
            v-for="(src, index) in slides"
            :key="src"
            :src="src"
            :class="{ active: currentIndex === index }"
            alt=""
            v-bind="getMediaDimensions(src)"
            loading="lazy"
            decoding="async"
        />
      </div>

      <span class="reveal second-part">
        <i18n-t keypath="home.contact.secondPart" scope="global"><template #together><em>{{ t('home.contact.secondPartTerms.together') }}</em></template></i18n-t>
      </span>
    </div>
  </section>
</template>

<style scoped>
section {
  margin-top: 50vh;
  margin-bottom: 5vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 1rem;
}

.sentence {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1vw;
  font-size: 3.2vw;
  font-weight: 400;
  line-height: 1;
  white-space: nowrap;
}

.images {
  position: relative;
  width: 14.5vw;
  aspect-ratio: 4 / 3;
  flex-shrink: 0;
  overflow: hidden;
}

.images img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
}

.images img.active {
  opacity: 1;
}

em {
  font-weight: inherit;
}

/* TEXT REVEAL */

.reveal {
  opacity: 0;
  transform: translateY(20px);

  transition:
      opacity 0.8s ease,
      transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.sentence.visible .reveal {
  opacity: 1;
  transform: translateY(0);
}

.first-part {
  transition-delay: 0s;
}

.second-part {
  transition-delay: 0.15s;
}

/* RESPONSIVE */

@media (max-width: 600px) {
  .sentence {
    flex-direction: column;
    font-size: 5.5vw;
    gap: 1rem;
  }

  .images {
    width: 40vw;
  }

  section {
    margin-bottom: 10vh;
  }
}

/* REDUCED MOTION */

@media (prefers-reduced-motion: reduce) {
  .reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>