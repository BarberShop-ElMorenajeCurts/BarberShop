export const HOME_METADATA = {
  es: { title: 'ElMorenaje Cuts | Barbería en Curaçao', description: 'Barbería en Curaçao. Cortes de pelo, barba y cortes para niños en ElMorenaje Cuts. Conoce al equipo, consulta disponibilidad y reserva tu cita online.' },
  en: { title: 'ElMorenaje Cuts | Barbershop in Curaçao', description: 'Barbershop in Curaçao. Haircuts, beard grooming and children’s haircuts at ElMorenaje Cuts. Meet the team, check availability and book your appointment online.' },
}
const escape = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
export const homeUrl = (origin, language = 'es') => `${new URL(origin).origin}/${language === 'en' ? '?lang=en' : ''}`
export const homeAlternates = origin => [
  { language: 'es', url: homeUrl(origin, 'es') },
  { language: 'en', url: homeUrl(origin, 'en') },
  { language: 'x-default', url: homeUrl(origin, 'es') },
]
const httpsUrl = value => {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : null } catch { return null }
}

/** Only published business data; no customers, appointments, calendar IDs or credentials. */
export function localBusinessData(catalog, origin, language = 'es') {
  const settings = catalog?.settings
  const address = settings?.address?.[language]
  if (catalog?.mode !== 'live' || !settings?.businessDataConfirmed || !address?.trim()) return null
  const base = new URL(origin).origin
  const business = {
    '@context': 'https://schema.org', '@type': 'HairSalon', '@id': `${base}/#business`,
    name: settings.name, url: homeUrl(base, language), image: `${base}/el-morenaje-logo.png`,
    address: { '@type': 'PostalAddress', streetAddress: address, addressCountry: 'CW' },
  }
  if (/^\+?\d{7,20}$/.test(settings.whatsapp || '')) business.telephone = `+${settings.whatsapp.replace(/^\+/, '')}`
  const maps = httpsUrl(settings.mapsUrl); if (maps) business.hasMap = maps
  const social = [settings.instagram, settings.facebook, settings.tiktok].map(httpsUrl).filter(Boolean)
  if (social.length) business.sameAs = [...new Set(social)]
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const opening = []
  // Match the visible opening hours: union of intervals for active barbers.
  for (const day of days) {
    const weekday = (days.indexOf(day) + 1) % 7
    const intervals = (catalog.barbers || []).filter(b => b.active).flatMap(b => b.weeklyHours || [])
      .filter(h => h.weekday === weekday && /^\d{2}:\d{2}$/.test(h.start) && /^\d{2}:\d{2}$/.test(h.end) && h.start < h.end)
      .map(h => ({ start: h.start, end: h.end })).sort((a, b) => a.start.localeCompare(b.start))
    const merged = []
    for (const interval of intervals) {
      const previous = merged.at(-1)
      if (previous && interval.start <= previous.end) previous.end = previous.end > interval.end ? previous.end : interval.end
      else merged.push({ ...interval })
    }
    for (const interval of merged) opening.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${day}`, opens: interval.start, closes: interval.end })
  }
  if (opening.length) business.openingHoursSpecification = opening
  return business
}

/** Identical HTML for visitors and crawlers, localized by an explicit URL. */
export function renderHomepageSeo(html, catalog, origin, language = 'es') {
  if (!html.includes('</head>')) return html
  const locale = language === 'en' ? 'en' : 'es', metadata = HOME_METADATA[locale]
  let result = html.replace(/<html\b([^>]*)\blang="[^"]*"/i, `<html$1lang="${locale}"`)
    .replace(/<title>[^<]*<\/title>/i, `<title>${escape(metadata.title)}</title>`)
  const replaceOrAdd = (pattern, tag) => { result = pattern.test(result) ? result.replace(pattern, tag) : result.replace('</head>', `${tag}\n</head>`) }
  replaceOrAdd(/<meta\b[^>]*name="description"[^>]*>/i, `<meta name="description" content="${escape(metadata.description)}">`)
  replaceOrAdd(/<link\b[^>]*rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escape(homeUrl(origin, locale))}">`)
  for (const [property, content] of [['og:title', metadata.title], ['og:description', metadata.description], ['og:url', homeUrl(origin, locale)], ['og:locale', locale === 'en' ? 'en_CW' : 'es_CW']]) {
    replaceOrAdd(new RegExp(`<meta\\b[^>]*property="${property}"[^>]*>`, 'i'), `<meta property="${property}" content="${escape(content)}">`)
  }
  result = result.replace(/<link\b[^>]*rel="alternate"[^>]*hreflang="[^"]*"[^>]*>/gi, '')
    .replace(/<script\b[^>]*id="business-structured-data"[^>]*>[\s\S]*?<\/script>/gi, '')
  const alternates = homeAlternates(origin).map(item => `<link rel="alternate" hreflang="${item.language}" href="${escape(item.url)}">`).join('')
  const schema = localBusinessData(catalog, origin, locale)
  const structured = schema ? `<script id="business-structured-data" type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''
  return result.replace('</head>', `${alternates}${structured}\n</head>`)
}
