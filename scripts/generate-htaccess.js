import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Read project data
const projects = JSON.parse(
    fs.readFileSync(
        path.resolve(__dirname, '../src/projects/projects.json'),
        'utf-8'
    )
)

// Escape special regex characters
const escapeRegex = value =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Generate valid project IDs
const projectIds = [...new Set(
    projects.map(project => project.id)
)]

// Generate Apache rewrite rule
const projectRule = projectIds.length
    ? `RewriteRule ^work/(${projectIds.map(escapeRegex).join('|')})/?$ /index.html [L]`
    : '# No project routes'

// Read .htaccess template
const template = fs.readFileSync(
    path.resolve(__dirname, '../public/.htaccess'),
    'utf-8'
)

// Validate placeholder
const placeholder = '# GENERATED_PROJECT_ROUTES'

if (!template.includes(placeholder)) {
    throw new Error('Project routes placeholder missing in .htaccess')
}

// Replace placeholder
const htaccess = template.replace(
    placeholder,
    projectRule
)

// Write generated .htaccess
fs.writeFileSync(
    path.resolve(__dirname, '../dist/.htaccess'),
    htaccess,
    'utf-8'
)

console.log(
    `Successfully generated .htaccess with ${projectIds.length} project routes`
)