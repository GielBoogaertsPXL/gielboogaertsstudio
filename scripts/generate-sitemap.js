import fs from 'node:fs'

import {
    baseUrl,
    languages,
    pagePaths
} from './seo-routes.js'

const entries = pagePaths.flatMap(pagePath => {
    const alternateLinks = [
        ...languages.map(lang => ({
            lang,
            href: `${baseUrl}/${lang}${pagePath}`
        })),
        {
            lang: 'x-default',
            href: `${baseUrl}/en${pagePath}`
        }
    ]

    return languages.map(lang => `  <url>
    <loc>${baseUrl}/${lang}${pagePath}</loc>
${alternateLinks.map(alternate => `    <xhtml:link rel="alternate" hreflang="${alternate.lang}" href="${alternate.href}" />`).join('\n')}
  </url>`)
})

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`

fs.mkdirSync(
    new URL('../dist/', import.meta.url),
    { recursive: true }
)

fs.writeFileSync(
    new URL('../dist/sitemap.xml', import.meta.url),
    sitemap,
    'utf8'
)

console.log(
    `Sitemap generated successfully: ${entries.length} URLs`
)