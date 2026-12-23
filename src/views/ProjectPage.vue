<script setup>
import {useI18n} from 'vue-i18n'
import {ref, computed, onUnmounted, watch} from 'vue'
import {useHeroStore} from '@/stores/useHeroStore'
import {getMediaDimensions} from '@/utils/mediaDimensions'

const {locale, t} = useI18n()

const props = defineProps({
  project: Object,
  prev: Object,
  next: Object
})

/* APP TAG VISIBILITY */

const heroStore = useHeroStore()
const projectInformation = ref(null)

watch(projectInformation, (element, previous, onCleanup) => {
  heroStore.isOnProject = false
  if (!element) return

  let observer

  function updateObserver() {
    observer?.disconnect()

    const inset = Math.max(0, window.innerHeight / 2 - 1)

    observer = new IntersectionObserver(([entry]) => {
      heroStore.isOnProject = entry.isIntersecting
    }, {
      threshold: 0,
      rootMargin: `-${inset}px 0px -${inset}px 0px`
    })

    observer.observe(element)
  }

  updateObserver()
  window.addEventListener('resize', updateObserver)

  onCleanup(() => {
    observer?.disconnect()
    window.removeEventListener('resize', updateObserver)
    heroStore.isOnProject = false
  })
}, {flush: 'post'})


/* SCROLL REVEAL */

const visibleItems = ref(new Set())
const observers = []
const observed = new Set()

function revealRef(el, index) {
  if (!el || observed.has(index)) return

  observed.add(index)

  const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          visibleItems.value.add(index)

          if (el.tagName === 'VIDEO') {
            el.play().catch(() => {
            })
          }

          observer.disconnect()
        }
      },
      {threshold: 0.1}
  )

  observer.observe(el)
  observers.push(observer)
}


/* HERO VIDEO */

const heroVideoSources = computed(() => {
  const video = props.project?.video

  if (!video) return null

  if (typeof video === 'object') {
    return {
      mp4: video.mp4 || null,
      webm: video.webm || null
    }
  }

  if (typeof video === 'string') {
    const basePath = video.replace(/\.(mp4|webm)$/i, '')

    return {
      mp4: `${basePath}.mp4`,
      webm: `${basePath}.webm`
    }
  }

  return null
})


/* PROJECT MEDIA */

const media = computed(() => {
  return props.project?.media || props.project?.content || []
})


/* VIDEO LOOP */

const sectionVideoRefs = ref([])
const loopTimeouts = {}
const LOOP_DELAY_MS = 2000

function handleVideoEnded(index) {
  clearTimeout(loopTimeouts[index])

  loopTimeouts[index] = setTimeout(() => {
    const videoEl = sectionVideoRefs.value[index]

    if (videoEl) {
      videoEl.currentTime = 0
      videoEl.play().catch(() => {
      })
    }
  }, LOOP_DELAY_MS)
}


/* OTHER WORK */

const otherProjects = computed(() => {
  return [props.prev, props.next]
      .filter(Boolean)
      .filter(project => project.id !== props.project?.id)
      .filter((project, index, array) =>
          array.findIndex(p => p.id === project.id) === index
      )
})


/* LOCALIZED CONTENT */

function localized(value) {
  if (typeof value === 'object' && value !== null) {
    return value[locale.value] || value.en
  }

  return value
}


/* CLEANUP */

function resetMedia() {
  observers.forEach(observer => observer.disconnect())
  observers.length = 0

  observed.clear()
  visibleItems.value.clear()

  Object.keys(loopTimeouts).forEach(key => {
    clearTimeout(loopTimeouts[key])
    delete loopTimeouts[key]
  })

  sectionVideoRefs.value = []
}

watch(
    () => props.project?.id,
    resetMedia,
    {flush: 'sync'}
)

onUnmounted(resetMedia)
</script>

<template>


  <main v-if="project" :key="project.id">

    <RouterLink to="/work" class="back-button">
      {{ t('project.back') }}
    </RouterLink>

    <!-- PROJECT -->

    <section class="project-layout">

      <!-- LEFT COLUMN -->

      <div
          ref="projectInformation"
          class="project-information"
      >

        <div class="sticky-information">

          <!-- TITLE, TAG AND YEAR -->

          <div class="project-title">
            <h1 class="information">{{ project.title }}</h1>
            <span class="category">
    / {{ t('project.tags.' + project.tag) }} /
  </span>
            <span class="year">
    {{ project.year }}
  </span>
          </div>

          <!-- DESCRIPTION -->

          <div class="description">

            <template
                v-if="Array.isArray(localized(project.description))"
            >
              <p
                  v-for="(para, index) in localized(project.description)"
                  :key="index"
              >
                {{ para }}
              </p>
            </template>

            <p v-else>
              {{ localized(project.description) }}
            </p>

          </div>

          <!-- CONTEXT AND ROLE -->

          <div class="details">

            <p v-if="project.context">
              <span class="detail-label">{{ t('project.context') }} / </span>
              {{ localized(project.context) }}
            </p>

            <p v-if="project.role">
              <span class="detail-label">{{ t('project.role') }} / </span>
              {{ localized(project.role) }}
            </p>

          </div>

          <!-- LINKS -->

          <div class="links">

            <a
                v-if="project.downloadPdf"
                :href="project.downloadPdf.href"
                target="_blank"
                rel="noopener noreferrer"
                class="link"
            >
              {{ localized(project.downloadPdf.label) }} ↗
            </a>

            <a
                v-if="project.link"
                :href="project.link.href"
                target="_blank"
                rel="noopener noreferrer"
                class="link"
            >
              {{ localized(project.link.label) }} ↗
            </a>

          </div>

        </div>

      </div>

      <!-- RIGHT COLUMN -->

      <div class="project-media">

        <!-- HERO VIDEO -->

        <div
            v-if="heroVideoSources"
            class="hero-video-container"
        >
          <video
              autoplay
              loop
              muted
              playsinline
              disablepictureinpicture
              aria-hidden="true"
              :poster="project.cover"
              v-bind="getMediaDimensions(
    heroVideoSources.webm || heroVideoSources.mp4
)"
              class="looping-video"
          >
            <source
                v-if="heroVideoSources.webm"
                :src="heroVideoSources.webm"
                type="video/webm"
            />

            <source
                v-if="heroVideoSources.mp4"
                :src="heroVideoSources.mp4"
                type="video/mp4"
            />
          </video>
        </div>

        <!-- PROJECT MEDIA -->

        <template
            v-for="(block, index) in media"
            :key="index"
        >

          <!-- IMAGE -->

          <img
              v-if="block.type === 'image'"
              :ref="el => revealRef(el, index)"
              :src="block.src"
              :alt="localized(block.alt)"
              v-bind="getMediaDimensions(block.src)"
              :loading="index === 0 && !heroVideoSources ? 'eager' : 'lazy'"
              :fetchpriority="index === 0 && !heroVideoSources ? 'high' : 'auto'"
              decoding="async"
              class="scroll-item"
              :class="{ visible: visibleItems.has(index) }"
          />

          <!-- VIDEO -->

          <div
              v-else-if="block.type === 'video'"
              class="section-video-container scroll-item"
              :class="{ visible: visibleItems.has(index) }"
          >
            <video
                :ref="el => {
                  revealRef(el, index)
                  sectionVideoRefs[index] = el
                }"
                muted
                playsinline
                disablepictureinpicture
                aria-hidden="true"
                v-bind="getMediaDimensions(
    typeof block.sources === 'string'
        ? block.sources
        : block.sources?.webm || block.sources?.mp4
)"
                class="looping-video"
                @ended="handleVideoEnded(index)"
            >
              <source
                  v-if="block.sources?.webm"
                  :src="block.sources.webm"
                  type="video/webm"
              />

              <source
                  v-if="block.sources?.mp4"
                  :src="block.sources.mp4"
                  type="video/mp4"
              />

              <source
                  v-if="typeof block.sources === 'string'"
                  :src="block.sources"
                  type="video/mp4"
              />
            </video>
          </div>

          <!-- TEXT -->

          <p
              v-else-if="block.type === 'text'"
              :ref="el => revealRef(el, index)"
              class="media-text scroll-item"
              :class="{ visible: visibleItems.has(index) }"
          >
            {{ localized(block) }}
          </p>

        </template>

      </div>

    </section>

    <!-- OTHER WORK -->

    <section
        v-if="otherProjects.length"
        class="other-work"
    >

      <h2
          :ref="el => revealRef(el, 'other-work-title')"
          class="scroll-item"
          :class="{
            visible: visibleItems.has('other-work-title')
          }"
      >
        {{ t('project.otherWork') }}
      </h2>

      <div
          :ref="el => revealRef(el, 'other-work-projects')"
          class="other-projects scroll-item"
          :class="{
            visible:
                visibleItems.has('other-work-title') &&
                visibleItems.has('other-work-projects')
          }"
      >

        <RouterLink
            v-for="item in otherProjects"
            :key="item.id"
            :to="`/work/${item.id}`"
            class="other-project"
        >

          <img
              :src="item.cover"
              :alt="item.title"
              v-bind="getMediaDimensions(item.cover)"
              loading="lazy"
              decoding="async"
          />

          <div class="text">
            <span class="information">
              {{ item.title }} / {{ t('project.tags.' + item.tag) }} /
            </span>
            <span class="year">
              {{ item.year }}
            </span>
          </div>

        </RouterLink>

      </div>

    </section>

  </main>
</template>

<style scoped>

/* BACK BUTTON */

.back-button {
  position: fixed;
  top: 1rem;
  left: 1rem;

  font-size: 1rem;
  font-weight: 400;
  color: inherit;
  text-decoration: none;
}


/* PROJECT LAYOUT */

main {
  position: relative;
  padding: 4vw 1rem 0;
}

.project-layout {
  margin-top: 4rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  align-items: start;
}


/* LEFT COLUMN */

.project-information {
  align-self: stretch;
  min-width: 0;
  padding-bottom: 10rem;
}

.sticky-information {
  position: sticky;
  top: calc(4vw + 4rem);
  width: 75%;
}


/* TITLE AND METADATA */

/* TITLE AND METADATA */

.project-title {
  font: inherit;
  font-size: 1.25rem;
  font-weight: 400;
  line-height: 1.2;
  margin: 0 0 2rem;
}

.information {
  display: inline;
  font: inherit;
  letter-spacing: inherit;
  color: inherit;
  margin: 0;
  padding: 0;
}

.category {
  font-weight: 400;
}

.year {
  font-weight: 300;
}


/* DESCRIPTION */

.description {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.description p {
  font-weight: 400;
  font-size: 1rem;
  line-height: 1.3;
  text-align: left;
  margin: 0;
}


/* CONTEXT AND ROLE */

.details {
  margin-top: 2rem;
}

.details p {
  font-size: 1rem;
  line-height: 1.3;
  font-weight: 400;
  margin: 0;
}

.detail-label {
  font-weight: 400;
}


/* LINKS */

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-top: 1rem;
}

.link {
  font-size: 1rem;
}


/* RIGHT COLUMN */

.project-media {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-width: 0;
}

.project-media img {
  display: block;
  width: 100%;
  height: auto;
}


/* VIDEO */

.hero-video-container,
.section-video-container {
  width: 100%;
  overflow: hidden;
}

.looping-video {
  display: block;
  width: 100%;
  height: auto;
  pointer-events: none;
  user-select: none;
  aspect-ratio: auto 4 / 3;
}

.media-text {
  font-size: 1rem;
  line-height: 1.3;
  margin: 0;
}


/* OTHER WORK */

.other-work {
  margin-top: 30vw;
  margin-bottom: 20vw;
}

.other-work h2 {
  font-size: 10vw;
  font-weight: 600;
  line-height: 0.85;
  letter-spacing: -0.045em;
  white-space: nowrap;
  margin: 0 0 1rem;
}

.other-projects {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.other-project {
  display: block;
  min-width: 0;
}

.other-project img {
  aspect-ratio: 4 / 3;
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
}

.text {
  margin-top: 0.25rem;
  font-size: 1rem;
  line-height: 1.2;
}


/* SCROLL REVEAL */

.scroll-item {
  opacity: 0;
  transition: opacity 0.8s ease;
}

.scroll-item.visible {
  opacity: 1;
}


/* OTHER WORK REVEAL */

.other-projects.scroll-item {
  transition-delay: 0.2s;
}


/* TABLET */

@media screen and (max-width: 1000px) {

  .sticky-information {
    width: 90%;
  }

  .project-title {
    font-size: 1rem;
  }

  .project-media {
    gap: 1rem;
  }

}


/* MOBILE */

@media screen and (max-width: 600px) {

  main {
    padding: 5rem 0 0;
  }

  .project-layout {
    grid-template-columns: 1fr;
    gap: 3rem;
  }

  .sticky-information {
    position: static;
    width: 100%;
    padding: 0 1rem;
  }

  .project-title {
    margin-bottom: 1.5rem;
  }

  .project-media {
    gap: 1rem;
  }

  .other-work {
    margin-top: 30vw;
    margin-bottom: 20vw;
  }

  .other-work h2 {
    font-size: 14.2vw;
  }

  .other-projects {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

}


/* REDUCED MOTION */

@media (prefers-reduced-motion: reduce) {

  .scroll-item {
    opacity: 1;
    transition: none;
  }

  .other-projects.scroll-item {
    transition-delay: 0s;
  }

}

</style>