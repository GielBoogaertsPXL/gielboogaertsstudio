<script setup>
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  watch
} from 'vue'

import {getMediaDimensions} from '@/utils/mediaDimensions'
import { useTransitionStore } from '@/stores/useTransitionStore'
import { useHeroStore } from '@/stores/useHeroStore'

const props = defineProps({
  sources: {
    type: [Object, String],
    required: true
  },
  poster: {
    type: String,
    default: undefined
  },
  loopDelay: {
    type: Number,
    default: 0
  }
})

const transitionStore = useTransitionStore()
const heroStore = useHeroStore()

const videoEl = ref(null)
const sourcesAttached = ref(false)

const normalizedSources = computed(() => {
  if (typeof props.sources === 'string') {
    const isWebm = /\.webm(?:[?#]|$)/i.test(props.sources)

    return {
      webm: isWebm ? props.sources : null,
      mp4: isWebm ? null : props.sources
    }
  }

  return {
    webm: props.sources?.webm || null,
    mp4: props.sources?.mp4 || null
  }
})

const dimensions = computed(() =>
    getMediaDimensions(
        normalizedSources.value.webm ||
        normalizedSources.value.mp4
    )
)

let loadingObserver
let playbackObserver
let motionQuery

let inViewport = false
let disposed = false
let playbackVersion = 0

let loopTimeout = null

function canPlay() {
  return (
      !disposed &&
      inViewport &&
      !document.hidden &&
      !motionQuery?.matches &&
      transitionStore.phase !== 'cover' &&
      heroStore.tagIntroFinished
  )
}

function attachSources() {
  const video = videoEl.value

  if (!video || sourcesAttached.value || disposed) {
    return
  }

  const sources = normalizedSources.value

  if (!sources.webm && !sources.mp4) {
    return
  }

  // Preserve the preferred source order.
  if (sources.webm) {
    const source = document.createElement('source')

    source.src = sources.webm
    source.type = 'video/webm'

    video.appendChild(source)
  }

  if (sources.mp4) {
    const source = document.createElement('source')

    source.src = sources.mp4
    source.type = 'video/mp4'

    video.appendChild(source)
  }

  sourcesAttached.value = true

  video.load()

  loadingObserver?.disconnect()
}

function clearLoopTimeout() {
  if (loopTimeout !== null) {
    clearTimeout(loopTimeout)
    loopTimeout = null
  }
}

function pausePlayback() {
  playbackVersion++

  clearLoopTimeout()

  videoEl.value?.pause()
}

async function startPlayback() {
  const video = videoEl.value

  if (!video || !canPlay()) return

  if (loopTimeout !== null) return

  attachSources()

  if (!sourcesAttached.value) return

  if (video.ended) {
    if (props.loopDelay > 0) {
      scheduleReplay()
      return
    }

    video.currentTime = 0
  }

  if (!video.paused) return

  const version = ++playbackVersion

  try {
    await video.play()

    if (version !== playbackVersion) return

    if (!canPlay()) {
      video.pause()
    }
  } catch {
    // Playback may be blocked or interrupted.
    // Keep the poster or current frame visible.
  }
}

function scheduleReplay() {
  clearLoopTimeout()

  if (!canPlay()) return

  loopTimeout = setTimeout(() => {
    loopTimeout = null

    const video = videoEl.value

    if (!video || !canPlay()) return

    video.currentTime = 0

    startPlayback()
  }, props.loopDelay)
}

function handleEnded() {
  if (props.loopDelay > 0) {
    scheduleReplay()
  }
}

function updatePlayback() {
  if (canPlay()) {
    startPlayback()
  } else {
    pausePlayback()
  }
}

watch(
    [
      () => transitionStore.phase,
      () => heroStore.tagIntroFinished
    ],
    () => {
      updatePlayback()
    },
    {
      flush: 'post'
    }
)

onMounted(() => {
  const video = videoEl.value

  if (!video) return

  motionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
  )

  loadingObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          attachSources()
        }
      },
      {
        rootMargin: '400px 0px',
        threshold: 0
      }
  )

  playbackObserver = new IntersectionObserver(
      ([entry]) => {
        inViewport =
            entry.isIntersecting &&
            entry.intersectionRatio >= 0.1

        updatePlayback()
      },
      {
        threshold: 0.1
      }
  )

  loadingObserver.observe(video)
  playbackObserver.observe(video)

  document.addEventListener(
      'visibilitychange',
      updatePlayback
  )

  motionQuery.addEventListener(
      'change',
      updatePlayback
  )
})

onBeforeUnmount(() => {
  disposed = true

  pausePlayback()

  loadingObserver?.disconnect()
  playbackObserver?.disconnect()

  document.removeEventListener(
      'visibilitychange',
      updatePlayback
  )

  motionQuery?.removeEventListener(
      'change',
      updatePlayback
  )

  const video = videoEl.value

  if (video) {
    video.removeAttribute('src')

    video.querySelectorAll('source').forEach(
        source => source.remove()
    )

    video.load()
  }
})
</script>

<template>
  <video
      ref="videoEl"
      :poster="poster"
      v-bind="dimensions"
      :loop="loopDelay === 0"
      preload="metadata"
      muted
      playsinline
      disablepictureinpicture
      aria-hidden="true"
      class="looping-video"
      @ended="handleEnded"
  ></video>
</template>

<style scoped>
.looping-video {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: auto 4 / 3;
  pointer-events: none;
  user-select: none;
}
</style>
