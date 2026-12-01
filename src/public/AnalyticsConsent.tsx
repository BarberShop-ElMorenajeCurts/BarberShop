import { useEffect, useState } from 'react'
import type { AppMode, Language } from '../lib/contracts'
import { analytics } from '../lib/analytics'
import { CONSENT_KEY } from '../lib/measurement.mjs'

export function AnalyticsConsent({ language, mode }: { language: Language; mode: AppMode }) {
  const [choice, setChoice] = useState(analytics.choice)
  const [open, setOpen] = useState(false)
  const t = (es: string, en: string) => language === 'es' ? es : en
  useEffect(() => {
    analytics.page(language, mode)
    const sync = (event: StorageEvent) => { if (event.key === CONSENT_KEY || event.key === null) { setChoice(analytics.choice()); analytics.page(language, mode) } }
    const refresh = () => { setChoice(analytics.choice()); analytics.page(language, mode) }
    window.addEventListener('storage', sync)
    window.addEventListener('focus', refresh)
    return () => { window.removeEventListener('storage', sync); window.removeEventListener('focus', refresh) }
  }, [language, mode])
  if (!analytics.configured || mode === 'setup') return null
  const choose = (value: 'granted' | 'denied') => { analytics.consent(value); setChoice(value); setOpen(false) }
  return <>
    <button type="button" className="privacy-preferences" onClick={() => setOpen(true)}>{t('Preferencias de privacidad', 'Privacy preferences')}</button>
    {(!choice || open) && <section className="analytics-consent" aria-label={t('Preferencias de estadísticas', 'Analytics preferences')}>
      <div><strong>{t('Tu privacidad, tu elección.', 'Your privacy, your choice.')}</strong>
        <p>{t('¿Nos permites usar Google Analytics para entender las visitas y mejorar la web? Puedes reservar aunque rechaces las estadísticas.', 'May we use Google Analytics to understand visits and improve the website? You can book even if you decline analytics.')}</p>
        <a href={t('/privacidad', '/privacy')} target="_blank" rel="noopener noreferrer">{t('Política de Privacidad', 'Privacy Policy')}</a>
      </div>
      <div className="analytics-consent__actions">
        <button type="button" onClick={() => choose('denied')}>{t('Rechazar estadísticas', 'Decline analytics')}</button>
        <button type="button" onClick={() => choose('granted')}>{t('Aceptar estadísticas', 'Accept analytics')}</button>
        {choice && <button type="button" className="analytics-consent__close" onClick={() => setOpen(false)}>{t('Cerrar', 'Close')}</button>}
      </div>
    </section>}
  </>
}
