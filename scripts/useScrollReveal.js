
import {
  ref,
  onMounted,
  onUnmounted
} from 'vue'

let sharedObserver = null

const callbacks = new Map()

function releaseObserverIfEmpty() {
  if (callbacks.size !== 0) return

  sharedObserver?.disconnect()
  sharedObserver = null
}

function getObserver() {
  if (sharedObserver) {
    return sharedObserver
  }

  sharedObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return

          const callback =
              callbacks.get(entry.target)

          if (!callback) return

          callback()

          sharedObserver?.unobserve(entry.target)

          callbacks.delete(entry.target)
        })

        releaseObserverIfEmpty()
      },
      {
        threshold: 0.25
      }
  )

  return sharedObserver
}

export function useScrollReveal() {
  const el = ref(null)
  const visible = ref(false)

  let observedElement = null

  onMounted(() => {
    if (!el.value) return

    observedElement = el.value

    callbacks.set(
        observedElement,
        () => {
          visible.value = true
        }
    )

    getObserver().observe(observedElement)
  })

  onUnmounted(() => {
    if (!observedElement) return

    sharedObserver?.unobserve(observedElement)

    callbacks.delete(observedElement)

    releaseObserverIfEmpty()

    observedElement = null
  })

  return { el, visible }
}
