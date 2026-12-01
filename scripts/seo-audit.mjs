// Offline audit of public build output. No accounts, network or publication.
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { localBusinessData, renderHomepageSeo } from '../server/seo.mjs'
import business from '../config/business.public.json' with { type: 'json' }

const root = path.resolve('dist'), origin = 'https://elmorenajecuts.com'
if (!existsSync(path.join(root, 'index.html'))) { console.error('Falta dist/index.html. Ejecuta npm run build antes de la auditoría.'); process.exit(1) }
let errors = 0
function check(ok, label) { console.log(`${ok ? 'OK' : 'ERROR'}: ${label}`); if (!ok) errors++ }
const html = readFileSync(path.join(root, 'index.html'), 'utf8')
const sitemap = readFileSync(path.join(root, 'sitemap.xml'), 'utf8')
const robots = readFileSync(path.join(root, 'robots.txt'), 'utf8')
check(!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html), 'Portada disponible para indexación')
check(/<title>[^<]{15,100}<\/title>/.test(html), 'Título descriptivo')
check(/<meta[^>]+name="description"[^>]+content="[^"]{60,300}"/.test(html), 'Descripción de búsqueda')
check(html.includes(`rel="canonical" href="${origin}/"`), 'URL canónica')
for (const locale of ['es', 'en', 'x-default']) check(html.includes(`hreflang="${locale}"`), `Idioma alternativo ${locale}`)
check(sitemap.includes(`<loc>${origin}/?lang=en</loc>`), 'Versión inglesa en sitemap')
check(!sitemap.includes('/admin') && !sitemap.includes('/api/'), 'Sitemap sin rutas privadas')
check(robots.includes('Allow: /') && !/^Disallow: \/\s*$/m.test(robots), 'Rastreo público permitido')
check(robots.includes('Disallow: /admin') && robots.includes('Disallow: /api/'), 'Administración y API excluidas del rastreo')
check(robots.includes(`${origin}/sitemap.xml`), 'Sitemap anunciado en robots.txt')
for (const route of ['privacidad', 'privacy', 'condiciones', 'terms']) check(existsSync(path.join(root, route, 'index.html')), `Documento legal ${route}`)
// Exercise runtime localization with the public seed only; never open production data.
const sample = { mode: 'live', settings: { ...business.settings, businessDataConfirmed: true }, barbers: [] }
const english = renderHomepageSeo(html, sample, origin, 'en')
check(english.includes('<html lang="en"') && english.includes('Barbershop in Curaçao'), 'Metadatos ingleses preparados en HTML')
check(Boolean(localBusinessData(sample, origin)), 'Datos locales iniciales completos para el marcado')
console.log('Nota: el marcado real utiliza el catálogo del portal. Dirección vacía o datos sin confirmar impiden publicar LocalBusiness.')
console.log('La auditoría comprueba configuración técnica local; no mide posiciones ni certifica indexación o resultados enriquecidos.')
process.exitCode = errors ? 1 : 0
