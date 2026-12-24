<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import projects from '@/projects/projects.json'
import ProjectPage from '@/views/ProjectPage.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { useHead } from '@unhead/vue'
import { createCreativeWorkSchema } from '@/seo/creativeWork'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { locale } = useI18n()

const currentIndex = computed(() =>
    projects.findIndex(p => p.id === route.params.id)
)

const project = computed(() =>
    currentIndex.value !== -1 ? projects[currentIndex.value] : null
)

useHead(() => {
  const schema = createCreativeWorkSchema(
      project.value,
      locale.value
  )

  return {
    script: schema
        ? [
          {
            key: 'creativework-schema',
            type: 'application/ld+json',
            textContent: JSON.stringify(schema)
          }
        ]
        : []
  }
})

const prevProject = computed(() =>
    currentIndex.value !== -1
        ? projects[(currentIndex.value - 1 + projects.length) % projects.length]
        : null
)

const nextProject = computed(() =>
    currentIndex.value !== -1
        ? projects[(currentIndex.value + 1) % projects.length]
        : null
)
</script>

<template>
  <ProjectPage
      v-if="project"
      :project="project"
      :prev="prevProject"
      :next="nextProject"
  />

  <NotFoundView v-else />
</template>