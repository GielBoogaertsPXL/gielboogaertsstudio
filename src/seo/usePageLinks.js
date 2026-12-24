import { useHead } from '@unhead/vue'
import { useRoute, useRouter } from 'vue-router'

const baseUrl = 'https://gielboogaerts.com'

export function usePageLinks(page) {
    const route = useRoute()
    const router = useRouter()

    function getUrl(lang) {
        const params = { lang }

        if (page === 'projects') {
            params.id = route.params.id
        }

        const resolved = router.resolve({
            name: page,
            params
        })

        const path = resolved.path.replace(/\/+$/, '') || '/'

        return `${baseUrl}${path}`
    }

    return useHead(() => {
        if (
            route.name !== page ||
            !['en', 'nl'].includes(route.params.lang)
        ) {
            return {}
        }

        const enUrl = getUrl('en')
        const nlUrl = getUrl('nl')

        const canonicalUrl = route.params.lang === 'nl'
            ? nlUrl
            : enUrl

        return {
            link: [
                {
                    rel: 'canonical',
                    href: canonicalUrl
                },
                {
                    key: 'hreflang-en',
                    rel: 'alternate',
                    hreflang: 'en',
                    href: enUrl
                },
                {
                    key: 'hreflang-nl',
                    rel: 'alternate',
                    hreflang: 'nl',
                    href: nlUrl
                },
                {
                    key: 'hreflang-default',
                    rel: 'alternate',
                    hreflang: 'x-default',
                    href: enUrl
                }
            ],

            meta: [
                {
                    property: 'og:url',
                    content: canonicalUrl
                }
            ]
        }
    })
}