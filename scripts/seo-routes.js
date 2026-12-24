import fs from 'node:fs'

export const baseUrl = 'https://gielboogaerts.com'

export const languages = ['en', 'nl']

const projects = JSON.parse(
    fs.readFileSync(
        new URL('../src/projects/projects.json', import.meta.url),
        'utf8'
    )
)

export const projectIds = projects.map(project => project.id)

if (
    projectIds.some(id =>
        typeof id !== 'string'
        || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)
    )
    || new Set(projectIds).size !== projectIds.length
) {
    throw new Error('Invalid or duplicate project IDs')
}

export const removedProjectIds = [
    'archetype',
    'enzomari',
    'plantinpress',
    'macrotypography'
]

if (projectIds.some(id => removedProjectIds.includes(id))) {
    throw new Error(
        'An active project is marked as permanently removed'
    )
}

export const legacyProjectIds = [
    'microtype',
    'virgajesse',
    'jumbledscript',
    'typeinterplay',
    'phoneticalphabet',
    'eopa'
].filter(id => projectIds.includes(id))

export const pagePaths = [
    '',
    '/work',
    '/about',
    ...projectIds.map(id => `/work/${id}`)
]