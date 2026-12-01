import test from 'node:test'
import assert from 'node:assert/strict'
import { CONSENT_KEY, createMeasurement } from '../../src/lib/measurement.mjs'

function fixture(options = {}) {
  let now = Date.UTC(2026, 11, 1), stored = null, disabled = true, loads = 0, clears = 0, publicPage = true
  const commands = []
  const environment = {
    now: () => now,
    storage: { getItem: () => stored, setItem: (key, value) => { assert.equal(key, CONSENT_KEY); stored = value } },
    isPublicPage: () => publicPage,
    disable: (id, value) => { assert.equal(id, 'G-2HB0YKT5NN'); disabled = value },
    tag: (...args) => commands.push(args), load: () => { loads++ }, clearCookies: () => { clears++ },
    referrerOrigin: () => 'https://example.com/', ...options,
  }
  const measurement = createMeasurement({ measurementId: 'G-2HB0YKT5NN', origin: 'https://elmorenajecuts.com', environment })
  return { measurement, environment, commands, events: () => commands.filter(args => args[0] === 'event'),
    get disabled() { return disabled }, get loads() { return loads }, get clears() { return clears },
    advance: ms => { now += ms }, store: value => { stored = value }, public: value => { publicPage = value } }
}
const confirmed = { id: 'private-reference', mode: 'live', status: 'confirmed', syncStatus: 'synced' }

test('no tag is loaded until explicit analytics acceptance; rejection does not collect', () => {
  const f = fixture(), m = f.measurement
  m.page('es', 'live')
  assert.equal(m.track('booking_start'), false)
  assert.equal(m.confirmed(confirmed), false)
  m.consent('denied')
  m.page('en', 'live')
  assert.equal(f.loads, 0)
  assert.deepEqual(f.commands, [])
  assert.equal(f.disabled, true)
  assert.equal(m.choice(), 'denied')
})

test('acceptance enables analytics only, with one loader and deduplicated localized pageviews', () => {
  const f = fixture(), m = f.measurement
  m.page('es', 'live'); m.consent('granted'); m.page('es', 'live'); m.page('en', 'live')
  assert.equal(f.loads, 1)
  assert.equal(f.disabled, false)
  assert.equal(f.commands[0][0], 'consent')
  assert.equal(f.commands[0][1], 'default')
  assert.ok(Object.values(f.commands[0][2]).every(value => value === 'denied'))
  assert.deepEqual(f.commands[1][2], { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
  const config = f.commands.find(args => args[0] === 'config')[2]
  assert.equal(config.send_page_view, false)
  assert.equal(config.allow_google_signals, false)
  assert.equal(config.allow_ad_personalization_signals, false)
  assert.deepEqual(f.events().map(args => args[2].page_location), ['https://elmorenajecuts.com/', 'https://elmorenajecuts.com/?lang=en'])
})

test('only confirmed synchronized live receipts count once; no customer or booking details leave the event allowlist', () => {
  const f = fixture(), m = f.measurement
  m.page('es', 'live'); m.consent('granted')
  for (const changes of [{ status: 'pending' }, { status: 'cancelled' }, { syncStatus: 'error' }, { syncStatus: 'pending' }, { mode: 'demo' }, { id: '' }]) {
    assert.equal(m.confirmed({ ...confirmed, ...changes }), false)
  }
  const parameters = { language: 'en', serviceId: 'hair-beard', email: 'private@example.com', name: 'Private person', phone: '12345678', startAt: 'private date', booking_id: 'private-reference' }
  assert.equal(m.confirmed(confirmed, parameters), true)
  assert.equal(m.confirmed(confirmed, parameters), false)
  const event = f.events().find(args => args[1] === 'booking_confirmed')
  assert.deepEqual(Object.keys(event[2]).sort(), ['language', 'page_location', 'send_to', 'service_id'])
  assert.equal(event[2].service_id, 'hair-beard')
  assert.doesNotMatch(JSON.stringify(f.commands), /private|12345678/i)
  assert.equal(m.track('unapproved_event', parameters), false)
})

test('contact events omit link URLs, message text and phone numbers', () => {
  const f = fixture(), m = f.measurement
  m.page('es', 'live'); m.consent('granted')
  assert.equal(m.link('https://wa.me/59996768925?text=private-message', 'es'), true)
  assert.equal(m.link('https://maps.app.goo.gl/private-place', 'en'), true)
  assert.equal(m.link('https://www.google.com/maps?q=private-query', 'es'), true)
  assert.equal(m.link('https://example.com/?email=private@example.com', 'es'), false)
  assert.equal(m.link('http://wa.me/123', 'es'), false)
  assert.doesNotMatch(JSON.stringify(f.commands), /private|59996768925/)
  assert.deepEqual(f.events().slice(1).map(args => args[1]), ['contact_whatsapp', 'get_directions', 'get_directions'])
})

test('private/local pages and setup/demo never load a tag even with saved consent', () => {
  for (const mode of ['live', 'demo', 'setup']) {
    const f = fixture(), m = f.measurement
    f.public(mode !== 'live') // The live case simulates a non-production or private route.
    m.page('es', mode); m.consent('granted')
    assert.equal(m.track('booking_start'), false)
    assert.equal(f.loads, 0)
    assert.equal(f.disabled, true)
  }
})

test('withdrawal disables future events and clears analytics cookies; another tab can revoke or restore consent', () => {
  const f = fixture(), m = f.measurement
  m.page('es', 'live'); m.consent('granted'); m.consent('denied')
  assert.equal(f.disabled, true)
  assert.equal(f.clears, 1)
  assert.equal(m.track('booking_start'), false)
  m.consent('granted')
  assert.equal(f.loads, 1)
  f.store(JSON.stringify({ version: 1, value: 'denied', expires: Date.UTC(2027, 0, 1) }))
  assert.equal(m.choice(), 'denied')
  assert.equal(f.disabled, true)
  assert.equal(m.track('booking_start'), false)
  f.store(JSON.stringify({ version: 1, value: 'granted', expires: Date.UTC(2027, 0, 1) }))
  assert.equal(m.track('booking_start'), true)
  assert.equal(f.commands.filter(args => args[0] === 'consent').at(-1)[2].analytics_storage, 'granted')
})

test('expired, removed and malformed consent stops further collection', () => {
  for (const invalidate of [f => f.advance(180 * 86400000), f => f.store(null), f => f.store('{broken')]) {
    const f = fixture(), m = f.measurement
    m.page('es', 'live'); m.consent('granted'); invalidate(f)
    assert.equal(m.choice(), null)
    assert.equal(m.track('booking_start'), false)
    assert.equal(f.disabled, true)
  }
})

test('restricted browser storage permits an in-memory choice without breaking the site', () => {
  const f = fixture({ storage: { getItem() { throw Error('blocked') }, setItem() { throw Error('blocked') } } })
  f.measurement.page('es', 'live'); f.measurement.consent('granted')
  assert.equal(f.measurement.track('booking_start'), true)
  f.measurement.consent('denied')
  assert.equal(f.measurement.track('booking_start'), false)
})

test('tag or loader failures cannot turn a booking confirmation into an application error', () => {
  for (const options of [{ load() { throw Error('blocked') } }, { tag() { throw Error('blocked') } }]) {
    const f = fixture(options), m = f.measurement
    assert.doesNotThrow(() => { m.page('es', 'live'); m.consent('granted') })
    assert.equal(m.confirmed(confirmed), false)
    assert.doesNotThrow(() => m.consent('denied'))
  }
})
