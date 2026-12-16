
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const hostname = 'https://gielboogaerts.com'

// Read project data
const projects = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/projects/projects.json'), 'utf-8'))

// Static pages
const staticRoutes = [
    '/',
    '/work',
    '/about'
]

// Dynamic project pages
const projectRoutes = projects.map(project => `/work/${encodeURIComponent(project.id)}`)

// Combine all routes
const routes = [...new Set([
    ...staticRoutes,
    ...projectRoutes
])]

// Generate XML
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(route => `    <url>
        <loc>${hostname}${route}</loc>
    </url>`).join('\n')}
</urlset>
`

// Write sitemap to dist
const outputPath = path.resolve(__dirname, '../dist/sitemap.xml')

fs.mkdirSync(path.dirname(outputPath), { recursive: true })
fs.writeFileSync(outputPath, sitemap, 'utf-8')

console.log(`Sitemap generated successfully: ${routes.length} URLs`)
