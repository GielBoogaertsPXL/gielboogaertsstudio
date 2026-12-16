<script setup>
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { onMounted, onUnmounted, useTemplateRef } from 'vue'
import { useHeroStore } from '@/stores/useHeroStore'

const heroStore = useHeroStore()
const manifestEl = useTemplateRef('manifest')

let observer

function initObserver() {
  observer?.disconnect()

  const margin = window.innerHeight * 0.45

  observer = new IntersectionObserver(
      ([entry]) => {
        heroStore.isOnManifest = entry.isIntersecting
      },
      {
        threshold: 0,
        rootMargin: `-${margin}px 0px -${margin}px 0px`
      }
  )

  observer.observe(manifestEl.value)
}

onMounted(() => {
  initObserver()
  window.addEventListener('resize', initObserver)
})

onUnmounted(() => {
  observer?.disconnect()
  window.removeEventListener('resize', initObserver)
  heroStore.isOnManifest = false
})
</script>

<template>
  <section ref="manifest">
    <div class="sticky">
      <div class="paragraph">
        <p><i18n-t keypath="home.manifest.line1" scope="global"><template #idea><em>{{ t('home.manifest.line1Terms.idea') }}</em></template></i18n-t></p>
        <p><i18n-t keypath="home.manifest.line2" scope="global"><template #research><em>{{ t('home.manifest.line2Terms.research') }}</em></template><template #experimentation><em>{{ t('home.manifest.line2Terms.experimentation') }}</em></template></i18n-t></p>
        <p><i18n-t keypath="home.manifest.line3" scope="global"><template #thoughtful><em>{{ t('home.manifest.line3Terms.thoughtful') }}</em></template></i18n-t></p>
        <p><i18n-t keypath="home.manifest.line4" scope="global"><template #form><em>{{ t('home.manifest.line4Terms.form') }}</em></template><template #function><em>{{ t('home.manifest.line4Terms.function') }}</em></template></i18n-t></p>
      </div>
    </div>
  </section>
</template>

<style scoped>
section {
  margin-top: 300px;
  height: 300vh;
  view-timeline-name: --paragraph;
  view-timeline-axis: block;
}

.sticky {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.paragraph {
  text-align: center;
  padding: 0 1rem;
}

p {
  margin: 0;
  font-size: 2.5vw;
  font-weight: normal;
  line-height: 1.15;
  letter-spacing: -2%;

  animation: reveal linear both;
  animation-timeline: --paragraph;
}

p:nth-child(1) {
  animation-range: contain 0% contain 20%;
}

p:nth-child(2) {
  animation-range: contain 20% contain 40%;
}

p:nth-child(3) {
  animation-range: contain 40% contain 60%;
}

p:nth-child(4) {
  animation-range: contain 60% contain 80%;
}

@keyframes reveal {
  from {
    transform: translateY(50vh);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@media screen and (max-width: 550px) {
  .paragraph {
    margin-bottom: 10rem;
  }

  p {
    font-size: 4vw;
  }
}
</style>