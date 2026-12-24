export const personId = 'https://gielboogaerts.com/#person'

const expertise = {
    en: [
        'Graphic Design',
        'Digital Design',
        'Typography',
        'Editorial Design',
        'Book Design',
        'Visual Identity',
        'Web Design',
        'Front-end Development'
    ],

    nl: [
        'Grafisch ontwerp',
        'Digitaal ontwerp',
        'Typografie',
        'Redactioneel ontwerp',
        'Boekontwerp',
        'Visuele identiteit',
        'Webdesign',
        'Front-end development'
    ]
}

export function createPersonSchema(locale, description) {
    const lang = locale === 'nl' ? 'nl' : 'en'

    return {
        '@type': 'Person',
        '@id': personId,

        name: 'Giel Boogaerts',
        givenName: 'Giel',
        familyName: 'Boogaerts',

        url: 'https://gielboogaerts.com/en',
        image: 'https://gielboogaerts.com/photo.webp',

        jobTitle: lang === 'nl'
            ? 'Grafisch en digitaal ontwerper'
            : 'Graphic & Digital Designer',

        description,

        workLocation: {
            '@type': 'Place',
            address: {
                '@type': 'PostalAddress',
                addressLocality: 'Bree',
                addressRegion: 'Limburg',
                addressCountry: 'BE'
            }
        },

        knowsAbout: expertise[lang],

        alumniOf: [
            {
                '@type': 'EducationalOrganization',
                name: 'PXL-MAD School of Arts'
            },
            {
                '@type': 'EducationalOrganization',
                name: 'Plantin Institute of Typography'
            }
        ],

        sameAs: [
            'https://www.instagram.com/gielboogaerts.studio/',
            'https://www.linkedin.com/in/giel-boogaerts-581b96224/'
        ]
    }
}