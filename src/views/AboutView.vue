<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useScrollReveal } from '/scripts/useScrollReveal'
import { useSeoMeta, useHead } from '@unhead/vue'
import { personSchema } from '@/seo/person'
import { getMediaDimensions } from '@/utils/mediaDimensions'

const { t } = useI18n()

useSeoMeta({
  title: 'About — Giel Boogaerts',
  description: 'Giel Boogaerts is a graphic and digital designer based in Bree, Limburg, Belgium, with a background in typography, book design and front-end development.',
  ogTitle: 'About — Giel Boogaerts',
  ogDescription: 'An independent design practice based in Bree, Limburg, informed by typography, conceptual thinking and a systematic approach to visual communication.',
  ogType: 'profile',
  twitterCard: 'summary_large_image',
  twitterTitle: 'About — Giel Boogaerts',
  twitterDescription: 'Graphic and digital designer with a background in typography and book design.'
})

useHead({
  script: [
    {
      key: 'profile-schema',
      type: 'application/ld+json',
      textContent: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        '@id': 'https://gielboogaerts.com/about#profile',
        url: 'https://gielboogaerts.com/about',
        name: 'About Giel Boogaerts',
        mainEntity: personSchema
      })
    }
  ]
})

const { el: profileEl, visible: profileVisible } = useScrollReveal()
const { el: p1El, visible: p1Visible } = useScrollReveal()
const { el: p2El, visible: p2Visible } = useScrollReveal()
const { el: p3El, visible: p3Visible } = useScrollReveal()
const { el: p4El, visible: p4Visible } = useScrollReveal()
const { el: quoteEl, visible: quoteVisible } = useScrollReveal()

const keywords = computed(() => ['dutch', 'concept', 'system', 'swiss', 'total'].map(key => t(`about.keywords.${key}`)))
</script>

<template>
  <main>
    <h1 class="visually-hidden">
      {{ t('about.headings.main') }}
    </h1>
    <!-- PROFILE -->

    <section class="profile-section">

      <figure
          ref="profileEl"
          class="profile scroll-item"
          :class="{ visible: profileVisible }"
      >
        <img
            src="/photo.webp"
            alt="Giel Boogaerts"
            v-bind="getMediaDimensions('/photo.webp')"
            loading="eager"
            fetchpriority="high"
            decoding="async"
        />

        <figcaption>
          <span>GIEL BOOGAERTS / {{ t('about.profile.role') }} /</span>
          <span class="year">2002</span>
        </figcaption>

      </figure>

    </section>

    <section class="text-section">

      <p
          ref="p1El"
          class="paragraph scroll-item"
          :class="{ visible: p1Visible }"
      >
        <i18n-t keypath="about.location" scope="global"></i18n-t>
      </p>

    </section>


    <!-- EDUCATION -->

    <section class="text-section">

      <h2 class="visually-hidden">
        {{ t('about.headings.education') }}
      </h2>

      <p
          ref="p2El"
          class="paragraph scroll-item"
          :class="{ visible: p2Visible }"
      >
        <i18n-t keypath="about.education" scope="global"><template #master><em>{{ t('about.educationTerms.master') }}</em></template><template #book><em>{{ t('about.educationTerms.book') }}</em></template><template #digital><em>{{ t('about.educationTerms.digital') }}</em></template></i18n-t>
      </p>

    </section>


    <!-- INTERNSHIPS -->

    <section class="text-section">

      <h2 class="visually-hidden">
        {{ t('about.headings.internships') }}
      </h2>

      <p
          ref="p3El"
          class="paragraph scroll-item"
          :class="{ visible: p3Visible }"
      >
        <i18n-t keypath="about.internships" scope="global"><template #undercast><em>{{ t('about.internshipsTerms.undercast') }}</em></template><template #claes><em>{{ t('about.internshipsTerms.claes') }}</em></template></i18n-t>
      </p>

    </section>


    <!-- DESIGN PHILOSOPHY -->

    <section class="text-section">

      <h2 class="visually-hidden">
        {{ t('about.headings.philosophy') }}
      </h2>

      <p
          ref="p4El"
          class="paragraph scroll-item"
          :class="{ visible: p4Visible }"
      >
        {{ t('about.philosophy') }}
      </p>

    </section>


    <!-- KEYWORDS -->

    <section class="keywords-section">

      <h2 class="visually-hidden">
        {{ t('about.headings.keywords') }}
      </h2>

      <div class="keywords-sticky">

        <div class="keywords">

          <p
              v-for="word in keywords"
              :key="word"
              class="keyword"
          >
            {{ word }}
          </p>

        </div>

      </div>

    </section>


    <!-- QUOTE -->

    <section class="quote-section">

      <div
          ref="quoteEl"
          class="quote scroll-item"
          :class="{ visible: quoteVisible }"
      >

        <p class="paragraph">
          {{ t('about.quote.text') }}
        </p>

        <span class="quote-person">
          {{ t('about.quote.author') }}
        </span>

      </div>

    </section>

  </main>
</template>

<style scoped>

/* GENERAL */

main {
  padding-top: 8vw;
  width: 100%;
  color: var(--dark-color);
}

section {
  width: 100%;
}

p,
figure {
  margin: 0;
}

/* PROFILE */

.profile-section {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 65vh;
}

.profile {
  width: 17.5vw;
}

.profile img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}

.profile figcaption {
  display: flex;
  align-items: baseline;
  gap: 0.25em;
  margin-top: 0.25rem;

  font-size: 1.05vw;
  font-weight: 400;
  line-height: 1.1;
  white-space: nowrap;
}

.year {
  font-weight: 300;
}


/* PARAGRAPHS */

.text-section {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 33vw;
}

.paragraph {
  width: 65%;

  font: var(--header-2);
  font-size: 2.5vw;
  font-weight: 400;
  line-height: 1.15;
  letter-spacing: -0.035em;

  text-align: center;
  text-transform: uppercase;
}

.paragraph em {
  font-style: italic;
  font-weight: inherit;
}


/* KEYWORDS SCROLL SECTION */

.keywords-section {
  margin-top: 25vw;
  height: 350vh;

  view-timeline-name: --keywords;
  view-timeline-axis: block;
}

.keywords-sticky {
  position: sticky;
  top: 0;

  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;

  overflow: hidden;
}

.keywords {
  display: flex;
  flex-direction: column;
  align-items: center;

  width: 100%;
  padding: 0 1rem;
  box-sizing: border-box;
}

.keyword {
  margin: 0;

  font: var(--header-1);
  font-size: 11.5vw;
  font-weight: 600;
  font-style: italic;
  line-height: 0.88;
  letter-spacing: -0.045em;

  text-transform: uppercase;
  text-align: center;
  white-space: nowrap;
}


/* KEYWORDS SCROLL ANIMATION */

@supports (animation-timeline: view()) {

  .keyword {
    animation: keyword-reveal linear both;
    animation-timeline: --keywords;
  }

  .keyword:nth-child(1) {
    animation-range: contain 0% contain 16%;
  }

  .keyword:nth-child(2) {
    animation-range: contain 16% contain 32%;
  }

  .keyword:nth-child(3) {
    animation-range: contain 32% contain 48%;
  }

  .keyword:nth-child(4) {
    animation-range: contain 48% contain 64%;
  }

  .keyword:nth-child(5) {
    animation-range: contain 64% contain 80%;
  }

}

@keyframes keyword-reveal {
  from {
    transform: translateY(50vh);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}


/* FALLBACK FOR UNSUPPORTED BROWSERS */

@supports not (animation-timeline: view()) {

  .keywords-section {
    height: auto;
  }

  .keywords-sticky {
    position: relative;
    height: auto;
    overflow: visible;
  }

}


/* QUOTE */

.quote-section {
  display: flex;
  justify-content: center;
  align-items: center;

  margin-top: 30vw;
}

.quote {
  display: flex;
  flex-direction: column;
  align-items: center;

  width: 100%;
  gap: 3vw;
}

.quote-person {
  font-size: 2vw;
  font-weight: 400;
  line-height: 1.2;
  text-align: center;
}


/* SCROLL REVEAL */

.scroll-item {
  opacity: 0;
  transition: opacity 0.8s ease;
}

.scroll-item.visible {
  opacity: 1;
}


/* TABLET */

@media screen and (max-width: 1000px) {

  .profile {
    width: 22vw;
  }

  .profile figcaption {
    font-size: 1.3vw;
  }

  .paragraph {
    width: 75%;
    font-size: 4vw;
  }

  .quote-person {
    font-size: 2.5vw;
  }

}


/* MOBILE */

@media screen and (max-width: 600px) {

  .profile-section {
    min-height: 65vh;
    margin-top: 14vh;
  }

  .profile {
    width: 35vw;
  }

  .profile figcaption {
    font-size: 2vw;
  }

  .text-section {
    margin-top: 50vh;
  }

  .paragraph {
    width: 85%;
    font-size: 5.2vw;
  }

  .keywords-section {
    margin-top: 35vw;
  }

  .keyword {
    font-size: 11.5vw;
  }

  .keywords {
    padding: 0 0.5rem;
  }

  .quote-section {
    margin-top: 35vw;
    margin-bottom: 45vw;
  }

  .quote {
    gap: 5vw;
  }

  .quote-person {
    font-size: 3.5vw;
  }

}


/* REDUCED MOTION */

@media (prefers-reduced-motion: reduce) {

  .scroll-item {
    opacity: 1;
    transition: none;
  }

  .keyword {
    animation: none;
    opacity: 1;
    transform: none;
  }

  .keywords-section {
    height: auto;
  }

  .keywords-sticky {
    position: relative;
    height: auto;
    overflow: visible;
  }

}

</style>