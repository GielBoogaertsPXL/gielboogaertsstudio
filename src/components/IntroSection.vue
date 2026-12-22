<script setup>
import { useI18n } from 'vue-i18n'
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { getMediaDimensions } from '@/utils/mediaDimensions'

const { t, locale } = useI18n()

const sectionEl = ref(null)
const heading = ref(null)
const firstLine = ref(null)
const secondLine = ref(null)

let resizeObserver
let revealObserver

function resizeText() {
  if (!heading.value || !firstLine.value || !secondLine.value) return

  const style = window.getComputedStyle(heading.value)

  const availableWidth = heading.value.clientWidth
      - parseFloat(style.paddingLeft)
      - parseFloat(style.paddingRight)

  heading.value.style.fontSize = '100px'

  const firstLineWidth = firstLine.value.getBoundingClientRect().width
  const secondLineWidth = secondLine.value.getBoundingClientRect().width

  const textWidth = Math.max(firstLineWidth, secondLineWidth)

  const fontSize = (availableWidth / textWidth) * 100

  heading.value.style.fontSize = `${fontSize}px`
}

onMounted(async () => {
  await document.fonts.ready

  if (!sectionEl.value) return

  resizeText()

  resizeObserver = new ResizeObserver(resizeText)
  resizeObserver.observe(sectionEl.value)

  revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.15
      }
  )

  sectionEl.value.querySelectorAll('.reveal-group').forEach(el => {
    revealObserver.observe(el)
  })
})

watch(locale, resizeText, { flush: 'post' })

onUnmounted(() => {
  resizeObserver?.disconnect()
  revealObserver?.disconnect()
})
</script>

<template>
  <section ref="sectionEl">

    <h1 ref="heading" class="reveal-group">

      <span ref="firstLine" class="reveal first-line">
        {{ t('home.intro.firstLine') }}

        <img
            class="profile"
            src="/photo.webp"
            alt="Giel Boogaerts"
            v-bind="getMediaDimensions('/photo.webp')"
            @load="resizeText"
        >
      </span>

      <span ref="secondLine" class="reveal second-line">
        {{ t('home.intro.secondLine') }}
      </span>

    </h1>

    <div class="content reveal-group">

      <p class="reveal">
        {{ t('home.intro.description') }}
      </p>

      <img
          class="reveal"
          src="/images/hybridpublishing/HP_hero.webp"
          alt="Hybrid Publishing"
          v-bind="getMediaDimensions(
        '/images/hybridpublishing/HP_hero.webp'
    )"
      >

    </div>

  </section>
</template>

<style scoped>

section {
  margin-top: clamp(150px, 30vw, 500px);
}


/* HEADING */

h1 {
  padding: 0 1rem;
  line-height: 0.9;
  font-weight: 600;
}

h1 span {
  display: block;
  width: max-content;
  white-space: nowrap;
}

.profile {
  height: 0.75em;
  width: auto;
}


/* CONTENT */

.content {
  margin-top: 4rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding-left: 1rem;
}

.content img {
  display: block;
  width: 40%;
  height: auto;
}

p {
  font-size: 1.5rem;
  width: 40%;
  font-weight: 300;
  line-height: 1.3;
}


/* REVEAL ANIMATIONS */

.reveal {
  opacity: 0;
  transform: translateY(20px);

  transition:
      opacity 0.8s ease,
      transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.reveal-group.visible .reveal {
  opacity: 1;
  transform: translateY(0);
}


/* STAGGER */

.first-line {
  transition-delay: 0s;
}

.second-line {
  transition-delay: 0.15s;
}

.content .reveal {
  transition-delay: 0.3s;
}


/* TABLET */

@media screen and (max-width: 1000px) {
  .content {
    margin-top: 3rem;
  }

  p {
    width: 45%;
    font-size: 1.25rem;
  }

  .content img {
    width: 45%;
  }

}


/* MOBILE */

@media screen and (max-width: 600px) {

  section {
    margin-top: 25rem;
  }

  h1 {
    padding: 0 1rem;
  }

  .content {
    flex-direction: column;
    margin-top: 2rem;
    padding: 0 1rem;
    gap: 2rem;
  }

  p {
    width: 100%;
    font-size: 1.125rem;
  }

  .content img {
    width: 100%;
  }

}


/* SMALL MOBILE */

@media screen and (max-width: 380px) {

  section {
    margin-top: 100px;
  }

  .content {
    margin-top: 1.5rem;
    gap: 1.5rem;
  }

  p {
    font-size: 1rem;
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