<script setup>
import { RouterView } from "vue-router";
import AppHeader from "@/components/AppHeader.vue";
import AppFooter from "@/components/AppFooter.vue";
import AppTag from "@/components/AppTag.vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useHead } from '@unhead/vue'
import PageTransition from "@/components/PageTransition.vue";
import { useHeroStore } from '@/stores/useHeroStore'

const heroStore = useHeroStore()

const { locale } = useI18n()

useHead({
  htmlAttrs: {
    lang: computed(() => locale.value)
  },

  meta: [
    {
      property: 'og:image',
      content: 'https://gielboogaerts.com/images/og-image.jpg'
    },
    {
      name: 'twitter:image',
      content: 'https://gielboogaerts.com/images/og-image.jpg'
    },
    {
      property: 'og:locale',
      content: computed(() =>
          locale.value === 'nl' ? 'nl_BE' : 'en_GB'
      )
    }
  ]
})
</script>

<template>
  <div id="app">

    <Transition name="intro-overlay">
      <div
          v-if="!heroStore.tagIntroFinished"
          class="intro-overlay"
          aria-hidden="true"
      ></div>
    </Transition>

    <AppTag />

    <div
        id="content"
        :class="{ 'intro-active': !heroStore.tagIntroFinished }"
    >
      <AppHeader />
      <RouterView />
      <AppFooter />
    </div>

  </div>

  <PageTransition />
</template>

<style scoped>
#app {
  ::-webkit-scrollbar {
    display: none;
  }

  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10rem;
  isolation: auto;
}

#content {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  gap: 10rem;
  position: relative;
}

#content.intro-active {
  z-index: 0;
}

.intro-overlay {
  position: fixed;
  inset: 0;
  background-color: #ffffff;
  z-index: 1;
}

html[data-theme="dark"] .intro-overlay {
  background-color: #000000;
}

.intro-overlay-leave-active {
  transition: opacity 0.5s ease;
}

.intro-overlay-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .intro-overlay-leave-active {
    transition: none;
  }
}
</style>