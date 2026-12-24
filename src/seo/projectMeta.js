export function getProjectSeo(project, locale = 'en') {
    const lang = locale === 'nl' ? 'nl' : 'en'

    const localizedSeo = lang === 'nl'
        ? project?.seo?.nl
        : project?.seo

    return {
        title:
            localizedSeo?.title
            || project?.seo?.title
            || project?.title
            || '',

        description:
            localizedSeo?.description
            || project?.description?.[lang]?.[0]
            || project?.seo?.description
            || project?.description?.en?.[0]
            || ''
    }
}