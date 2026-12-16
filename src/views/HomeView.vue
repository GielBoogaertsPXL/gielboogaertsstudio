<script setup>
import HeroSection from "@/components/HeroSection.vue";
import IntroSection from "@/components/IntroSection.vue";
import { useScrollReveal } from "/scripts/useScrollReveal";
import ManifestSection from "@/components/ManifestSection.vue";
import PhotographySection from "@/components/PhotographySection.vue";
import EndSection from "@/components/EndSection.vue";
import { useSeoMeta } from '@unhead/vue'

useSeoMeta({
  title: 'Giel Boogaerts — Graphic & Web Design',
  description: 'Giel Boogaerts is a graphic and digital designer based in Bree, Belgium, working across visual identities, editorial design and web design.',
  ogTitle: 'Giel Boogaerts — Graphic & Web Design',
  ogDescription: 'Independent graphic and digital designer based in Bree, Belgium, working across typography, visual identities, print and digital media.',  ogType: 'website',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Giel Boogaerts — Graphic & Web Design',
  twitterDescription: 'Independent graphic and digital designer based in Bree, Belgium, working across typography, visual identities, print and digital media.',})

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