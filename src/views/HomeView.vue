<script setup>
import HeroSection from "@/components/HeroSection.vue";
import IntroSection from "@/components/IntroSection.vue";
import { useScrollReveal } from "/scripts/useScrollReveal";
import ManifestSection from "@/components/ManifestSection.vue";
import PhotographySection from "@/components/PhotographySection.vue";
import EndSection from "@/components/EndSection.vue";
import { usePageSeo } from '@/seo/usePageSeo.js'

usePageSeo('home')

const { el: welcomeEl, visible: welcomeVisible } = useScrollReveal()
</script>

<template>
  <main>
    <HeroSection />
    <div ref="welcomeEl" class="scroll-section" :class="{ visible: welcomeVisible }">
      <IntroSection />
    </div>
    <ManifestSection />
    <PhotographySection />
    <EndSection />
  </main>
</template>

<style scoped>
main {
  display: flex;
  flex-direction: column;
}

.scroll-section {
  opacity: 0;
  transition: opacity 0.8s ease;
}

.scroll-section.visible {
  opacity: 1;
}
</style>