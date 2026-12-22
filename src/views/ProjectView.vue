<script setup>
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import projects from '@/projects/projects.json'
import ProjectPage from '@/views/ProjectPage.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { useSeoMeta, useHead } from '@unhead/vue'
import { createCreativeWorkSchema } from '@/seo/creativeWork'

const route = useRoute()

const currentIndex = computed(() =>
    projects.findIndex(p => p.id === route.params.id)
)

const project = computed(() =>
    currentIndex.value !== -1 ? projects[currentIndex.value] : null
)

const seoTitle = computed(() => {
  if (!project.value) {
    return 'Project not found — Giel Boogaerts'
  }

  return `${project.value.seo?.title || project.value.title}`
})

const seoDescription = computed(() =>
    project.value?.seo?.description
    || project.value?.description?.en?.[0]
    || 'Graphic and digital design projects by Giel Boogaerts.'
)

useSeoMeta({
  title: seoTitle,
  description: seoDescription,
  ogTitle: seoTitle,
  ogDescription: seoDescription,
  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: seoTitle,
  twitterDescription: seoDescription
})

useHead(() => {
  const schema = createCreativeWorkSchema(project.value)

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