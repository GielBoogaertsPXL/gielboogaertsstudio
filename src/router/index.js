import { createRouter, createWebHistory } from 'vue-router'
import { nextTick } from 'vue'
import HomeView from '@/views/HomeView.vue'
import { useTransitionStore } from '@/stores/useTransitionStore'
import { useHeroStore } from '@/stores/useHeroStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition

    return { top: 0 }
  },

  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/work',
      name: 'work',
      component: () => import('@/views/WorkView.vue'),
    },
    {
      path: '/work/:id',
      name: 'projects',
      component: () => import('@/views/ProjectView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/views/AboutView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
    /*
    {
      path: '/application',
      name: 'application',
      component: () => import('@/views/ApplicationViewEN.vue'),
    },
    */
  ],
})

/* PAGE TRANSITION SETTINGS */

const transitionDuration = 500
const maxLoadingTime = 3000

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

let transitionActive = false
let transitionTarget = null

/* WAIT FOR PAGE CONTENT */

async function waitForPageLoad() {
  // Wait for Vue to render the new page
  await nextTick()

  // Wait for the browser to calculate the layout
  await new Promise(resolve => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve)
    })
  })

  // Select visible and non-lazy-loaded images
  const images = Array.from(
      document.querySelectorAll('#app img')
  ).filter(img => {
    const rect = img.getBoundingClientRect()

    const isVisible =
        rect.bottom > 0 &&
        rect.top < window.innerHeight &&
        rect.right > 0 &&
        rect.left < window.innerWidth

    return img.loading !== 'lazy' || isVisible
  })

  // Wait until images are loaded and decoded
  const imagePromises = images.map(async img => {
    try {
      if (img.loading === 'lazy') {
        img.loading = 'eager'
      }

      await img.decode()
    } catch {
      // Continue if an image fails to load
    }
  })

  // Wait for images and fonts, with a safety timeout
  await Promise.race([
    Promise.allSettled([
      document.fonts.ready,
      ...imagePromises
    ]),
    wait(maxLoadingTime)
  ])
}

/* BEFORE NAVIGATION */

router.beforeEach(async (to, from) => {
  // Prevent overlapping transitions
  if (transitionActive) return false

// Handle the initial website load
  if (!from.matched.length) {
    const heroStore = useHeroStore()

    const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches

    // Hero intro only on the homepage
    heroStore.introPlayed =
        to.name !== 'home' || prefersReducedMotion

    // Typographic intro on every initial page load
    heroStore.tagIntroFinished = prefersReducedMotion

    return
  }

  // Skip navigation within the same page
  if (to.path === from.path) return

  // Respect reduced motion preferences
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  const transitionStore = useTransitionStore()

  transitionActive = true
  transitionTarget = to

  // Cover the current page
  transitionStore.phase = 'cover'

  await nextTick()
  await wait(transitionDuration)
})

/* AFTER NAVIGATION */

router.afterEach(async (to, from, failure) => {
  if (!transitionActive || to !== transitionTarget) return

  const transitionStore = useTransitionStore()

  // Keep the overlay black until the new page is ready
  if (!failure) {
    await waitForPageLoad()
  }

  // Reveal the new page
  transitionStore.phase = 'reveal'

  await nextTick()
  await wait(transitionDuration)

  // Reset the transition
  transitionStore.phase = 'idle'
  transitionActive = false
  transitionTarget = null
})

/* ERROR HANDLING */

router.onError(() => {
  const transitionStore = useTransitionStore()

  transitionStore.phase = 'idle'
  transitionActive = false
  transitionTarget = null
})

export default router