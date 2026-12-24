import { useSeoMeta } from '@unhead/vue'
import { useI18n } from 'vue-i18n'

export function usePageSeo(
    page,
    { ogType = 'website', noindex = false } = {}
) {
    const { t } = useI18n()

    const key = `seo.${page}`

    return useSeoMeta({
        title: () => t(`${key}.title`),
        description: () => t(`${key}.description`),

        ogTitle: () => t(`${key}.title`),
        ogDescription: () => t(`${key}.ogDescription`),
        ogType,

        twitterCard: 'summary_large_image',
        twitterTitle: () => t(`${key}.title`),
        twitterDescription: () => t(`${key}.twitterDescription`),

        ...(noindex ? { robots: 'noindex, follow' } : {})
    })
}