import { personId } from './person'

const baseUrl = 'https://gielboogaerts.com'

const genres = {
    EDITORIAL: 'Editorial Design',
    WEBDESIGN: 'Web Design'
}

export function createCreativeWorkSchema(project) {
    if (!project) return null

    const projectUrl = `${baseUrl}/work/${project.id}`

    return {
        '@context': 'https://schema.org',
        '@type': 'CreativeWork',
        '@id': `${projectUrl}#creativework`,

        name: project.seo?.title || project.title,

        description:
            project.seo?.description
            || project.description?.en?.[0],

        url: projectUrl,

        image: new URL(project.cover, baseUrl).href,

        dateCreated: project.year,

        genre: genres[project.tag] || project.tag,

        creator: {
            '@type': 'Person',
            '@id': personId,
            name: 'Giel Boogaerts'
        },

        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': projectUrl
        }
    }
}