<script setup>
import projects from '@/projects/projects.json'
import { useScrollReveal } from '/scripts/useScrollReveal'
import { useSeoMeta } from '@unhead/vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { getMediaDimensions } from '@/utils/mediaDimensions'

useSeoMeta({
  title: 'Selected Work — Giel Boogaerts',
  description: 'A selection of graphic and digital design projects by Giel Boogaerts.',
  ogTitle: 'Selected Work — Giel Boogaerts',
  ogDescription: 'Selected projects across editorial design, print and digital media.',
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Selected Work — Giel Boogaerts',
  twitterDescription: 'Selected projects across editorial design, print and digital media.'
})

const projectMap = Object.fromEntries(
    projects.map(p => [p.id, p])
)

const projectOrder = [
  'typeinterplay',
  'phoneticalphabet',
  'hybridpublishing',
  'microtype',
  'eopa',
  'virgajesse',
  'jumbledscript'
]

const workItems = projectOrder.map(id => {
  const { el, visible } = useScrollReveal()

  return {
    project: projectMap[id],
    el,
    visible
  }
})
</script>

<template>
  <main>
    <h1 class="visually-hidden">{{ t('work.heading') }}</h1>
    <section>
      <div
          v-for="(item, index) in workItems"
          :key="item.project.id"
          :ref="element => item.el.value = element"
          class="scroll-item"
          :class="{ visible: item.visible.value }"
      >
        <RouterLink :to="{ name: 'projects', params: { lang: $route.params.lang || 'en', id: item.project.id }}">
          <img
              :id="item.project.id"
              :src="item.project.cover"
              :alt="item.project.title"
              v-bind="getMediaDimensions(item.project.cover)"
              :loading="index < 4 ? 'eager' : 'lazy'"
              :fetchpriority="index === 0 ? 'high' : 'auto'"
              decoding="async"
          />

          <div class="text">
            <h2 class="information">{{ item.project.title }} / {{ t('project.tags.' + item.project.tag) }} /</h2>&nbsp;<span class="year">{{ item.project.year }}</span>
          </div>

        </RouterLink>
      </div>
    </section>
  </main>
</template>

<style scoped>
section {
  padding-top: 8vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20vw;
}

/* PROJECT ITEMS */

.information {
  font-size: inherit;
  font-weight: inherit;
  line-height: inherit;
  letter-spacing: inherit;
  margin: 0;
  padding: 0;
}

.scroll-item {
  width: 50%;
  opacity: 0;
  transition: opacity 0.8s ease;
}

.scroll-item.visible {
  opacity: 1;
}

.scroll-item a {
  display: block;
  width: 100%;
}

.scroll-item img {
  display: block;
  width: 100%;
  height: auto;
}

/* PROJECT METADATA */

.text {
  display: flex;
  width: 100%;
  margin-top: 0.25rem;
}

.information {
  font-weight: 400;
}

.year {
  font-weight: 300;
}

/* RESPONSIVE */

@media screen and (max-width: 550px) {
  main {
    padding-top: 8vw;
  }

  section {
    gap: 30vw;
  }

  .scroll-item {
    width: 100%;
  }

  .text {
    padding: 0 0.5rem;
  }
}

/* REDUCED MOTION */

@media (prefers-reduced-motion: reduce) {
  .scroll-item {
    opacity: 1;
    transition: none;
  }
}
</style>