<script setup>
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { ref, onMounted, onUnmounted } from 'vue'
import { getMediaDimensions } from '@/utils/mediaDimensions'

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

let headingObserver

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

function getTranslateX(index) {
  if (index === 0) return 0

  const slideProgress = progress.value * (slides.length - 1)

  return Math.max(
      0,
      Math.min(100, (index - slideProgress) * 100)
  )
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleScroll)

  handleScroll()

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

  headingObserver.observe(headingEl.value)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleScroll)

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

    <div ref="sectionEl" class="scroll-area">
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