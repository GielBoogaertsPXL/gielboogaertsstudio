<script setup>
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { ref, onMounted, onUnmounted } from 'vue'
import { getMediaDimensions } from '@/utils/mediaDimensions'

const slides = [
  '/images/typeinterplay/TIP_hero.webp',
  '/images/phoneticalphabet/PAA_hero.webp',
  '/images/hybridpublishing/HP_hero.webp',
  '/images/jumbledscript/JS_hero.webp',
  '/images/microtype/MT_hero.webp'
]

const sentenceEl = ref(null)
const currentIndex = ref(0)
const visible = ref(false)

let intervalId
let observer

onMounted(() => {
  intervalId = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % slides.length
  }, 475)

  observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          visible.value = true
          observer.disconnect()
        }
      },
      {
        threshold: 0.25
      }
  )

  observer.observe(sentenceEl.value)
})

onUnmounted(() => {
  clearInterval(intervalId)
  observer?.disconnect()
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

      <div class="images">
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