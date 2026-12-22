
<script setup>
import {
  onMounted,
  onUnmounted,
  ref,
  useTemplateRef,
  watch
} from 'vue'

import { useHeroStore } from '@/stores/useHeroStore'
import { useRoute } from 'vue-router'

const route = useRoute()
const heroStore = useHeroStore()

const shouldPlayIntro = !heroStore.tagIntroFinished

const wrapperEl = useTemplateRef('wrapper')
const visible = ref(true)

const stretched = ref(!shouldPlayIntro)
const introFinished = ref(!shouldPlayIntro)
const instant = ref(!shouldPlayIntro)

let observer
let timeoutId
let introTimeoutId
let disposed = false


/* FINISH INTRO */

function finishTagIntro() {
  introFinished.value = true
  heroStore.tagIntroFinished = true
}


/* SKIP INTRO */

function skipIntro() {
  clearTimeout(timeoutId)
  clearTimeout(introTimeoutId)

  instant.value = true
  stretched.value = true

  finishTagIntro()

  heroStore.introPlayed = true
}


/* ROUTE CHANGE */

watch(
    () => route.path,
    () => {
      if (!introFinished.value) {
        skipIntro()
      }
    }
)


/* TAG MEASUREMENTS */

function measureTag() {
  const wrapper = wrapperEl.value

  if (!wrapper || disposed) return

  const tag = wrapper.querySelector('.tag')
  const [first, middle, last] = tag.children

  wrapper.style.width = 'max-content'

  const tagStyle = getComputedStyle(tag)
  const wrapperStyle = getComputedStyle(wrapper)

  const gap = parseFloat(tagStyle.columnGap) || 0
  const fontSize = parseFloat(tagStyle.fontSize)

  const padding =
      parseFloat(wrapperStyle.paddingLeft) +
      parseFloat(wrapperStyle.paddingRight)

  const firstWidth = first.getBoundingClientRect().width
  const middleWidth = middle.getBoundingClientRect().width
  const lastWidth = last.getBoundingClientRect().width

  const textWidth = Math.ceil(
      firstWidth +
      middleWidth +
      lastWidth +
      2 * gap +
      padding
  )

  const offset =
      (lastWidth - firstWidth) / 2 / fontSize

  wrapper.style.setProperty(
      '--initial-width',
      `${textWidth}px`
  )

  wrapper.style.setProperty(
      '--surname-offset',
      `${offset}`
  )

  wrapper.style.removeProperty('width')
}


/* MOUNT */

onMounted(async () => {

  const footer = document.querySelector('#footer')

  if (footer) {
    observer = new IntersectionObserver(([entry]) => {
      visible.value = !entry.isIntersecting
    })

    observer.observe(footer)
  }

  // Measure using the available font
  measureTag()

  // Update measurements when the webfonts are ready
  document.fonts.ready.then(() => {
    if (!disposed) {
      measureTag()
    }
  })

  // Skip the animation on other pages
  if (!shouldPlayIntro) {
    finishTagIntro()
    return
  }

  // Wait for fonts, with a maximum waiting time
  let fontTimeoutId

  await Promise.race([
    document.fonts.ready,
    new Promise(resolve => {
      fontTimeoutId = setTimeout(resolve, 1000)
    })
  ])

  clearTimeout(fontTimeoutId)

  if (
      disposed ||
      introFinished.value
  ) return

  measureTag()

  timeoutId = setTimeout(() => {
    stretched.value = true

    introTimeoutId = setTimeout(() => {
      finishTagIntro()
    }, 1000)

  }, 2000)
})


/* CLEANUP */

onUnmounted(() => {
  disposed = true

  clearTimeout(timeoutId)
  clearTimeout(introTimeoutId)

  observer?.disconnect()
})
</script>


<template>
  <div
      ref="wrapper"
      :class="[
        'tag-wrapper',
        {
            stretched,
            instant,
            hidden: !visible,
            'intro-active': !introFinished
        }
    ]"
  >
    <p
        class="tag"
        :class="{
          white: heroStore.isOnHeroCenter && route.name === 'home'
        }"
    >
      <span
          class="firstname"
          :class="{
            'hide-firstname': introFinished && heroStore.isOnProject
          }"
      >
        GIEL
      </span>

      <span
          class="surname"
          :class="{ 'surname-hidden': introFinished && (heroStore.isOnManifest || route.name === 'about') }"
      >
        BOOGAERTS
      </span>

      <span class="studio">
        STUDIO
      </span>
    </p>
  </div>
</template>

<style scoped>
@property --progress {
  syntax: '<number>';
  initial-value: 0;
  inherits: true;
}

.tag-wrapper {
  --progress: 0;
  --initial-font-size: 6rem;
  --final-font-size: 2rem;
  --surname-offset: 0;
  --initial-width: 100%;

  box-sizing: border-box;
  position: fixed;
  top: 0;
  left: 50%;
  height: 100vh;

  width: calc(
      var(--initial-width) * (1 - var(--progress)) +
      100% * var(--progress)
  );

  display: flex;
  align-items: center;

  transform: translateX(-50%);
  padding: 0 1rem;

  z-index: 2;
  pointer-events: none;
  mix-blend-mode: screen;

  transition:
      --progress 1s ease,
      opacity 0.4s ease;
}

.tag-wrapper.stretched {
  --progress: 1;
}

.tag-wrapper.instant {
  transition: opacity 0.4s ease;
}

.tag-wrapper.hidden {
  opacity: 0;
}

.tag {
  position: relative;
  width: 100%;
  margin: 0;

  display: flex;
  justify-content: space-between;
  align-items: center;
  column-gap: 0.25em;

  font: var(--header-3);

  font-size: calc(
      var(--initial-font-size) * (1 - var(--progress)) +
      var(--final-font-size) * var(--progress)
  );

  color: var(--dark-color);
  white-space: nowrap;

  transition: color 0.4s ease;
}

.firstname,
.surname,
.studio {
  flex-shrink: 0;
}

/* FIRSTNAME */

.firstname {
  opacity: 1;
  transition: opacity 0.4s ease;
}

.firstname.hide-firstname {
  opacity: 0;
  pointer-events: none;
}

/* SURNAME */

.surname {
  position: relative;
  opacity: 1;

  transform: translateX(
      calc(
          var(--surname-offset) *
          1em *
          var(--progress)
      )
  );

  transition: opacity 0.4s ease;
}

.surname.surname-hidden {
  opacity: 0;
}

/* HERO COLOR */

.tag.white {
  color: white;
}

@media (prefers-reduced-motion: reduce) {
  .tag-wrapper,
  .tag,
  .firstname,
  .surname {
    transition: none;
  }
}

/* RESPONSIVE */

@media screen and (max-width: 1400px) {
  .tag-wrapper {
    --initial-font-size: 5rem;
  }
}

@media screen and (max-width: 1100px) {
  .tag-wrapper {
    --initial-font-size: 4rem;
  }
}

@media screen and (max-width: 900px) {
  .tag-wrapper {
    --initial-font-size: 3rem;
    --final-font-size: 1.5rem;
  }
}

@media screen and (max-width: 680px) {
  .tag-wrapper {
    --initial-font-size: 2rem;
  }
}

@media screen and (max-width: 450px) {
  .tag-wrapper {
    --initial-font-size: 1.6rem;
  }
}

.tag-wrapper.intro-active {
  mix-blend-mode: normal;
  color: #000000;
}

:global(html[data-theme="dark"]) .tag-wrapper.intro-active {
  color: #ffffff;
}
</style>