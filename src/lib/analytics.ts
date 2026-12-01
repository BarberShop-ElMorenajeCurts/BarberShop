import { createMeasurement } from './measurement.mjs'
import { measurementId, consentDays } from '../../config/analytics.public.json'
import { origin } from '../../config/legal.public.json'

declare global {
  interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }
}
const flags = window as unknown as Record<string, unknown>
export const analytics = createMeasurement({ measurementId, origin, consentDays, environment: {
  now: Date.now,
  storage: { getItem: key => localStorage.getItem(key), setItem: (key, value) => localStorage.setItem(key, value) },
  isPublicPage: () => window.location.origin === origin && window.location.pathname === '/',
  disable: (id, value) => { flags[`ga-disable-${id}`] = value },
  tag: (...args) => {
    window.dataLayer ||= []
    window.gtag ||= function () { window.dataLayer!.push(arguments) }
    window.gtag(...args)
  },
  load: id => {
    if (document.getElementById('elmorenaje-ga4')) return
    const script = document.createElement('script')
    script.id = 'elmorenaje-ga4'; script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
    document.head.appendChild(script)
  },
  referrerOrigin: () => { try { return new URL(document.referrer).origin + '/' } catch { return '' } },
  clearCookies: () => {
    const names = document.cookie.split(';').map(cookie => cookie.trim().split('=')[0]).filter(name => /^_ga(?:_|$)/.test(name))
    for (const name of names) for (const domain of ['', `; Domain=${window.location.hostname}`, `; Domain=.${window.location.hostname}`]) document.cookie = `${name}=; Max-Age=0; Path=/${domain}; SameSite=Lax; Secure`
  },
} })
