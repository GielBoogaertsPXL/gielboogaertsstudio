import { createRouter, createWebHistory } from 'vue-router'
import { nextTick } from 'vue'
import { useTransitionStore } from '@/stores/useTransitionStore'
import { useHeroStore } from '@/stores/useHeroStore'
import i18n from '@/i18n'

function redirectProjectToEnglish(to) {
  return {
    name: 'projects',
    params: {
      lang: 'en',
      id: to.params.id
    },
    query: to.query,
    hash: to.hash
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  sensitive: true,

  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition

    return { top: 0 }
  },


  routes: [
    // LANGUAGE ROUTES

    {
      path: '/:lang(en|nl)',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/:lang(en|nl)/work',
      name: 'work',
      component: () => import('@/views/WorkView.vue'),
    },
    {
      path: '/:lang(en|nl)/work/:id',
      name: 'projects',
      component: () => import('@/views/ProjectView.vue'),
    },
    {
      path: '/:lang(en|nl)/about',
      name: 'about',
      component: () => import('@/views/AboutView.vue'),
    },

    // DEFAULT LANGUAGE

    {
      path: '/',
      redirect: {
        name: 'home',
        params: { lang: 'en' }
      },
    },

    // PREVIOUS URL STRUCTURE

    {
      path: '/work',
      redirect: {
        name: 'work',
        params: { lang: 'en' }
      },
    },
    {
      path: '/about',
      redirect: {
        name: 'about',
        params: { lang: 'en' }
      },
    },
    {
      path: '/work/:id(typeinterplay|phoneticalphabet|hybridpublishing|microtype|eopa|virgajesse|jumbledscript)',
      redirect: redirectProjectToEnglish,
    },

    // LEGACY PROJECT URLS

    {
      path: '/projects/:id(microtype|virgajesse|jumbledscript|typeinterplay|phoneticalphabet|eopa)',
      redirect: redirectProjectToEnglish,
    },

    // LOCALIZED NOT FOUND

    {
      path: '/:lang(en|nl)/:pathMatch(.*)*',
      name: 'localized-not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },

    // GENERAL NOT FOUND

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],

})

/* LANGUAGE SYNCHRONIZATION */

router.afterEach((to, from, failure) => {
  if (failure) return

  const lang = to.params.lang === 'nl' ? 'nl' : 'en'

  i18n.global.locale.value = lang
})

/* PAGE TRANSITION SETTINGS */

const transitionDuration = 500
const maxLoadingTime = 600

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

let transitionActive = false
let transitionTarget = null

/* WAIT FOR PAGE CONTENT */


/* WAIT FOR PAGE CONTENT */

function isInViewport(element) {
  const rect = element.getBoundingClientRect()

  return (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.right > 0 &&
      rect.left < window.innerWidth
  )
}


async function waitForPageLoad() {
  let timeoutId

  async function preparePage() {
    // Wait for Vue to render the new page
    await nextTick()

    // Allow layout and scroll restoration to settle
    await new Promise(resolve => {
      requestAnimationFrame(() => {
        requestAnimationFrame(resolve)
      })
    })

    // Only consider images within the current viewport
    const images = Array.from(
        document.querySelectorAll('#content main img')
    ).filter(img => {
      return (
          isInViewport(img) &&
          img.loading !== 'lazy'
      )
    })

    // Decode visible eager-loaded images
    const imagePromises = images.map(async img => {
      try {
        await img.decode()
      } catch {
        // Continue if an image fails to load
      }
    })

    await Promise.allSettled(imagePromises)
  }

  try {
    await Promise.race([
      preparePage(),

      new Promise(resolve => {
        timeoutId = setTimeout(
            resolve,
            maxLoadingTime
        )
      })
    ])
  } finally {
    clearTimeout(timeoutId)
  }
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
    heroStore.tagIntroFinished =
        prefersReducedMotion

    return
  }

  // Skip navigation within the same page
  if (to.path === from.path) return

  // Respect reduced motion preferences
  if (
      window.matchMedia(
          '(prefers-reduced-motion: reduce)'
      ).matches
  ) {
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
  if (
      !transitionActive ||
      to !== transitionTarget
  ) {
    return
  }

  const transitionStore = useTransitionStore()

  try {
    // Prepare the new page
    if (!failure) {
      await waitForPageLoad()
    }
  } catch (error) {
    console.warn(
        'Page preparation failed:',
        error
    )
  } finally {
    // Only finish the active transition
    if (
        transitionActive &&
        to === transitionTarget
    ) {
      transitionStore.phase = 'reveal'

      await nextTick()
      await wait(transitionDuration)

      if (to === transitionTarget) {
        transitionStore.phase = 'idle'
        transitionActive = false
        transitionTarget = null
      }
    }
  }
})


/* ERROR HANDLING */

router.onError(() => {
  const transitionStore = useTransitionStore()

  transitionStore.phase = 'idle'
  transitionActive = false
  transitionTarget = null
})

export default router