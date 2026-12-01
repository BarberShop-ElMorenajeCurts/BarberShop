export const CONSENT_KEY = 'elmorenaje-analytics-choice-v1'
const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }
const events = new Set(['booking_start', 'booking_confirmed', 'contact_whatsapp', 'get_directions'])

/** Only aggregate events with an explicit parameter allowlist. Environment is injectable for offline tests. */
export function createMeasurement({ measurementId, origin, consentDays = 180, environment: env }) {
  const configured = /^G-[A-Z0-9]{6,20}$/.test(measurementId || '')
  let choice = null, storageAvailable = true, loaded = false, sentConsent = 'denied', lastPage = '', language = 'es', mode = 'setup'
  const seenBookings = new Set()
  const disable = value => { if (configured) env.disable(measurementId, value) }
  disable(true)
  function refresh() {
    if (storageAvailable) {
      let raw
      try { raw = env.storage.getItem(CONSENT_KEY) } catch { storageAvailable = false }
      if (storageAvailable) {
        try {
          const saved = JSON.parse(raw || 'null')
          choice = saved?.version === 1 && ['granted', 'denied'].includes(saved.value) && saved.expires > env.now() ? saved : null
        } catch { choice = null }
      }
    }
    if (choice && choice.expires <= env.now()) choice = null
    if (choice?.value !== 'granted' || mode !== 'live' || !env.isPublicPage()) {
      disable(true)
      if (loaded && sentConsent !== 'denied') {
        try { env.tag('consent', 'update', { ...denied }); sentConsent = 'denied' } catch { /* Collection remains disabled. */ }
      }
    }
    return choice?.value || null
  }
  function ready() {
    if (!configured || refresh() !== 'granted' || mode !== 'live' || !env.isPublicPage()) return false
    try {
      disable(false)
      if (!loaded) {
        env.tag('consent', 'default', { ...denied })
        env.tag('consent', 'update', { ...denied, analytics_storage: 'granted' })
        sentConsent = 'granted'
        env.tag('js', new Date(env.now()))
        env.tag('config', measurementId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: pageUrl(), page_referrer: env.referrerOrigin() })
        env.load(measurementId)
        loaded = true
      }
      if (sentConsent !== 'granted') { env.tag('consent', 'update', { ...denied, analytics_storage: 'granted' }); sentConsent = 'granted' }
      return true
    } catch { disable(true); return false }
  }
  function pageUrl() { return `${origin}/${language === 'en' ? '?lang=en' : ''}` }
  function pageView() {
    if (!ready() || lastPage === language) return
    try {
      env.tag('event', 'page_view', { send_to: measurementId, language, page_location: pageUrl(), page_referrer: env.referrerOrigin(), page_title: `ElMorenaje Cuts | ${language === 'en' ? 'Barbershop in Curaçao' : 'Barbería en Curaçao'}` })
      lastPage = language
    } catch { /* Measurement must not interrupt the website. */ }
  }
  function track(name, parameters = {}) {
    if (!events.has(name) || !ready()) return false
    const safe = { send_to: measurementId, language: parameters.language === 'en' ? 'en' : 'es', page_location: pageUrl() }
    if (/^[a-zA-Z0-9_-]{1,80}$/.test(parameters.serviceId || '')) safe.service_id = parameters.serviceId
    try { env.tag('event', name, safe); return true } catch { return false }
  }
  return {
    configured,
    choice: refresh,
    page(languageValue, modeValue) { language = languageValue === 'en' ? 'en' : 'es'; mode = modeValue; pageView() },
    consent(value) {
      if (!['granted', 'denied'].includes(value)) return
      choice = { version: 1, value, expires: env.now() + consentDays * 86400000 }
      try { env.storage.setItem(CONSENT_KEY, JSON.stringify(choice)) } catch { storageAvailable = false }
      disable(value !== 'granted')
      if (loaded) {
        try { env.tag('consent', 'update', { ...denied, analytics_storage: value }); sentConsent = value } catch { disable(true) }
      }
      if (value === 'denied') { lastPage = ''; try { env.clearCookies() } catch { /* Browser storage can be restricted. */ } }
      else pageView()
    },
    track,
    confirmed(receipt, parameters = {}) {
      if (receipt?.mode !== 'live' || receipt.status !== 'confirmed' || receipt.syncStatus !== 'synced' || !receipt.id || seenBookings.has(receipt.id)) return false
      const sent = track('booking_confirmed', parameters)
      if (sent) { if (seenBookings.size >= 100) seenBookings.clear(); seenBookings.add(receipt.id) }
      return sent
    },
    link(href, languageValue) {
      let url; try { url = new URL(href) } catch { return false }
      if (url.protocol !== 'https:') return false
      if (url.hostname === 'wa.me') return track('contact_whatsapp', { language: languageValue })
      if (url.hostname === 'maps.app.goo.gl' || (url.hostname === 'www.google.com' && url.pathname.startsWith('/maps'))) return track('get_directions', { language: languageValue })
      return false
    },
  }
}
