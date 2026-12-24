import { personId } from './person.js'
import { getProjectSeo } from './projectMeta.js'

const baseUrl = 'https://gielboogaerts.com'

const genres = {
    en: {
        EDITORIAL: 'Editorial Design',
        WEBDESIGN: 'Web Design'
    },

    nl: {
        EDITORIAL: 'Redactioneel ontwerp',
        WEBDESIGN: 'Webdesign'
    }
}

export function createCreativeWorkSchema(
    project,
    locale = 'en'
) {
    if (!project) return null

    const lang = locale === 'nl' ? 'nl' : 'en'

    const projectUrl =
        `${baseUrl}/${lang}/work/${project.id}`

    const pageId = `${projectUrl}#webpage`

    const creativeWorkId =
        `${baseUrl}/en/work/${project.id}#creativework`

    const seo = getProjectSeo(project, lang)

    return {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': pageId,

        url: projectUrl,
        inLanguage: lang,

        name: seo.title,
        description: seo.description,

        mainEntity: {
            '@type': 'CreativeWork',
            '@id': creativeWorkId,

            name: seo.title,
            description: seo.description,

            url: projectUrl,

            image: new URL(project.cover, baseUrl).href,

            dateCreated: project.year,

            genre: genres[lang][project.tag] || project.tag,

            creator: {
                '@type': 'Person',
                '@id': personId,
                name: 'Giel Boogaerts'
            },

            mainEntityOfPage: {
                '@id': pageId
            }
        }
    }
}