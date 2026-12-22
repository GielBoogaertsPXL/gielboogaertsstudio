export const personId = 'https://gielboogaerts.com/#person'

export const personSchema = {
    '@type': 'Person',
    '@id': personId,

    name: 'Giel Boogaerts',
    givenName: 'Giel',
    familyName: 'Boogaerts',

    url: 'https://gielboogaerts.com/',
    image: 'https://gielboogaerts.com/photo.webp',

    jobTitle: 'Graphic & Digital Designer',

    description: 'Giel Boogaerts is a graphic and digital designer based in Bree, Limburg, Belgium, with a background in typography, book design and front-end development.',

    workLocation: {
        '@type': 'Place',
        address: {
            '@type': 'PostalAddress',
            addressLocality: 'Bree',
            addressRegion: 'Limburg',
            addressCountry: 'BE'
        }
    },

    knowsAbout: [
        'Graphic Design',
        'Digital Design',
        'Typography',
        'Editorial Design',
        'Book Design',
        'Visual Identity',
        'Web Design',
        'Front-end Development'
    ],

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

    mainEntityOfPage: {
        '@id': 'https://gielboogaerts.com/about#profile'
    },

    sameAs: [
        'https://www.instagram.com/gielboogaerts.studio/',
        'https://www.linkedin.com/in/giel-boogaerts-581b96224/'
    ],
}