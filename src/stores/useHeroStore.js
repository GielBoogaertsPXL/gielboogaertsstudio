import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useHeroStore = defineStore('hero', () => {
  const isOnHeroCenter = ref(false)
  const isOnHeroTop = ref(false)

  const introPlayed = ref(false)
  const tagIntroFinished = ref(false)

  const isOnManifest = ref(false)
  const isOnProject = ref(false)

  return {
    isOnHeroCenter,
    isOnHeroTop,
    introPlayed,
    tagIntroFinished,
    isOnManifest,
    isOnProject,
  }
})