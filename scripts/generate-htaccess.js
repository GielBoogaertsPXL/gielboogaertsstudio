import fs from 'node:fs'

import {
    baseUrl,
    projectIds,
    removedProjectIds,
    legacyProjectIds
} from './seo-routes.js'

const active = projectIds.join('|')
const legacy = legacyProjectIds.join('|')
const removed = removedProjectIds.join('|')

const replacements = {
    '# GENERATED_LEGACY_PROJECT_REDIRECTS': [
            active
                ? `RewriteRule ^work/(${active})/?$ ${baseUrl}/en/work/$1 [R=301,L]`
                : '',

            legacy
                ? `RewriteRule ^projects/(${legacy})/?$ ${baseUrl}/en/work/$1 [R=301,L]`
                : ''
        ].filter(Boolean).join('\n')
        || '# No legacy project redirects',

    '# GENERATED_PROJECT_SLASH_REDIRECTS': active
        ? `RewriteRule ^((?:en|nl)/work/(?:${active}))/$ ${baseUrl}/$1 [R=301,L]`
        : '# No project slash redirects',

    '# GENERATED_REMOVED_PROJECT_ROUTES': removed
        ? `RewriteRule ^(?:work|projects|(?:en|nl)/work)/(?:${removed})/?$ - [G,L]`
        : '# No removed projects',

    '# GENERATED_PROJECT_ROUTES': active
        ? `RewriteRule ^(?:en|nl)/work/(?:${active})$ /index.html [L]`
        : '# No project routes'
}

let htaccess = fs.readFileSync(
    new URL('../public/.htaccess', import.meta.url),
    'utf8'
)

for (const [placeholder, rule] of Object.entries(replacements)) {
    if (htaccess.split(placeholder).length !== 2) {
        throw new Error(
            `Missing or duplicated placeholder: ${placeholder}`
        )
    }

    htaccess = htaccess.replace(placeholder, rule)
}

fs.mkdirSync(
    new URL('../dist/', import.meta.url),
    { recursive: true }
)

fs.writeFileSync(
    new URL('../dist/.htaccess', import.meta.url),
    htaccess,
    'utf8'
)

console.log(
    `Successfully generated .htaccess for ${projectIds.length * 2} localized project routes`
)