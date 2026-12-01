import test from 'node:test'
import assert from 'node:assert/strict'
import { localBusinessData, renderHomepageSeo } from './seo.mjs'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { loadConfig } from './config.mjs'
import { createApplication } from './http.mjs'

const origin = 'https://elmorenajecuts.com'
const catalog = () => ({ mode: 'live', settings: { name: 'ElMorenaje Cuts', businessDataConfirmed: true, address: { es: '133 Kaminda Saliña, Curaçao', en: '133 Kaminda Saliña, Curaçao' }, whatsapp: '+59996768925', instagram: 'https://www.instagram.com/el_morenajecuts/', mapsUrl: 'https://maps.app.goo.gl/XojiECBmmb8r8gSE6' }, barbers: [
  { active: true, calendarId: 'PRIVATE_CALENDAR', weeklyHours: [{ weekday: 1, start: '09:30', end: '13:00' }, { weekday: 1, start: '14:00', end: '21:30' }] },
  { active: true, weeklyHours: [{ weekday: 1, start: '11:00', end: '15:00' }] },
  { active: false, weeklyHours: [{ weekday: 0, start: '01:00', end: '23:00' }] },
], bookings: [{ customer: { name: 'PRIVATE_CUSTOMER' } }] })
const shell = '<!doctype html><html lang="es"><head><title>Original</title><meta name="description" content="Original"><link rel="canonical" href="https://elmorenajecuts.com/"></head><body><div id="root"></div></body></html>'

test('local business markup follows current public hours, omits private data and requires a visible address', () => {
  const value = catalog(), result = localBusinessData(value, origin)
  assert.equal(result['@type'], 'HairSalon')
  assert.deepEqual(result.openingHoursSpecification.map(h => [h.dayOfWeek, h.opens, h.closes]), [['https://schema.org/Monday', '09:30', '21:30']])
  assert.ok(!JSON.stringify(result).includes('PRIVATE_'))
  value.barbers[1].active = false
  assert.equal(localBusinessData(value, origin).openingHoursSpecification.length, 2, 'preserve lunch gap when no active barber covers it')
  value.settings.address.en = ''
  assert.equal(localBusinessData(value, origin, 'en'), null)
  value.settings.businessDataConfirmed = false
  assert.equal(localBusinessData(value, origin), null)
  value.mode = 'demo'; value.settings.businessDataConfirmed = true
  assert.equal(localBusinessData(value, origin), null)
})

test('localized HTML has matching canonical and alternates before JavaScript, and escapes JSON-LD safely', () => {
  const value = catalog()
  value.settings.name = '</script><script>alert(1)</script>'
  const english = renderHomepageSeo(shell, value, origin, 'en')
  assert.match(english, /<html lang="en"/)
  assert.match(english, /<title>[^<]*Barbershop in Curaçao/)
  assert.ok(english.includes('rel="canonical" href="https://elmorenajecuts.com/?lang=en"'))
  assert.ok(english.includes('hreflang="es"') && english.includes('hreflang="en"') && english.includes('hreflang="x-default"'))
  assert.ok(!english.includes('</script><script>alert'))
  const json = /type="application\/ld\+json">(.*?)<\/script>/.exec(english)[1]
  assert.equal(JSON.parse(json).name, value.settings.name)
  assert.equal((renderHomepageSeo(english, value, origin, 'es').match(/id="business-structured-data"/g) || []).length, 1)
  assert.equal(renderHomepageSeo('<html><body>test</body></html>', value, origin), '<html><body>test</body></html>')
})

test('HTTP homepage serves language-specific HTML and schema without changing private or legal routes', async t => {
  const parent = fs.realpathSync(os.tmpdir()), directory = fs.mkdtempSync(path.join(parent, 'elmorenaje-seo-'))
  const config = loadConfig({ APP_MODE: 'live', APP_ORIGIN: 'http://localhost', DATA_DIR: path.join(directory, 'data'), GOOGLE_CLIENT_ID: 'test-only', GOOGLE_CLIENT_SECRET: 'test-only', ADMIN_GOOGLE_EMAIL: 'admin@example.invalid', TOKEN_ENCRYPTION_KEY: Buffer.alloc(32).toString('base64') })
  config.distDir = path.join(directory, 'dist')
  fs.mkdirSync(path.join(config.distDir, 'privacy'), { recursive: true })
  fs.writeFileSync(path.join(config.distDir, 'index.html'), shell)
  fs.writeFileSync(path.join(config.distDir, 'privacy', 'index.html'), '<html><head><title>Privacy</title></head><body>Privacy</body></html>')
  const app = createApplication(config, { adapter: { connected: () => false, emailConfigured: () => false } })
  const saved = app.store.get('catalog'); saved.settings.businessDataConfirmed = true; app.store.set('catalog', saved)
  t.after(async () => {
    await app.close()
    const target = fs.realpathSync(directory)
    assert.equal(path.dirname(target), parent); assert.ok(path.basename(target).startsWith('elmorenaje-seo-'))
    fs.rmSync(target, { recursive: true, force: true })
  })
  await new Promise(resolve => app.server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${app.server.address().port}`
  const response = await fetch(base + '/?lang=en'), html = await response.text()
  assert.equal(response.status, 200)
  assert.ok(html.includes('<html lang="en"') && html.includes('http://localhost/?lang=en'))
  assert.ok(html.includes('business-structured-data'))
  assert.equal(Number(response.headers.get('content-length')), Buffer.byteLength(html))
  assert.equal(response.headers.get('cache-control'), 'no-cache')
  const head = await fetch(base + '/?lang=en', { method: 'HEAD' })
  assert.equal(await head.text(), '')
  assert.equal(head.headers.get('content-length'), response.headers.get('content-length'))
  assert.ok((await (await fetch(base + '/')).text()).includes('<html lang="es"'))
  const admin = await fetch(base + '/admin')
  assert.equal(await admin.text(), shell)
  assert.equal(admin.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.equal((await fetch(base + '/api/admin/overview')).status, 401)
  assert.ok(!(await (await fetch(base + '/privacy')).text()).includes('business-structured-data'))
})
