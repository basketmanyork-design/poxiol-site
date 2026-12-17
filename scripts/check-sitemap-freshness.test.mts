import assert from 'node:assert/strict'
import {test} from 'node:test'

import {getRouteLastModified} from '../lib/sitemap-freshness.ts'

test('sitemap freshness advances only routes whose public content changed', () => {
  assert.equal(getRouteLastModified('/about/').toISOString(), '2026-12-13T00:00:00.000Z')
  assert.equal(getRouteLastModified('/soccer-jersey-supplier-australia/').toISOString(), '2026-12-17T00:00:00.000Z')
  assert.equal(getRouteLastModified('/privacy-policy/').toISOString(), '2026-11-16T00:00:00.000Z')
  assert.equal(getRouteLastModified('/solutions/').toISOString(), '2026-12-16T00:00:00.000Z')
  assert.equal(getRouteLastModified('/shipping-after-sales/').toISOString(), '2026-11-15T00:00:00.000Z')
  assert.equal(getRouteLastModified('/certificates-testing/').toISOString(), '2026-12-17T00:00:00.000Z')
  assert.equal(getRouteLastModified('/oem-odm/').toISOString(), '2026-12-16T00:00:00.000Z')
  assert.equal(getRouteLastModified('/blog/').toISOString(), '2026-12-16T00:00:00.000Z')
  assert.equal(getRouteLastModified('/products/rugby-uniforms/').toISOString(), '2026-11-16T00:00:00.000Z')
  assert.equal(getRouteLastModified('/basketball-positions-explained/').toISOString(), '2026-12-17T00:00:00.000Z')
  assert.equal(getRouteLastModified('/soccer-offside-rule-explained/').toISOString(), '2026-11-16T00:00:00.000Z')
  assert.equal(getRouteLastModified('/products/hoodies-jackets/').toISOString(), '2026-11-16T00:00:00.000Z')
})

test('a newer CMS timestamp remains the source of truth', () => {
  assert.equal(
    getRouteLastModified('/guides/example/', new Date('2026-09-15T08:30:00.000Z')).toISOString(),
    '2026-09-15T08:30:00.000Z',
  )
})

test('the December discovery update covers changed buyer paths without backdating a later CMS revision', () => {
  const future = new Date('2027-01-01T00:00:00Z')
  const updated = [
    '/oem-volleyball-apparel-manufacturer/', '/custom-baseball-softball-uniforms/', '/quality-control-process/',
    '/projects/', '/projects/distributor-bulk-teamwear-program/', '/projects/australia-soccer-club-kit-project/',
    '/projects/school-athletics-multi-sport-program/', '/projects/usa-basketball-academy-uniform-program/', '/projects/middle-east-sports-event-program/',
    '/solutions/',
    '/resources/',
    '/blog/',
    '/custom-baseball-jerseys-for-clubs/',
    '/oem-baseball-apparel-manufacturer/',
    '/custom-volleyball-uniforms-for-schools/',
    '/soccer-teamwear-supplier-usa/',
    '/soccer-teamwear-supplier-uk/',
    '/soccer-jersey-supplier-australia/',
    '/oem-vs-odm-sportswear/',
    '/customization/',
    '/customization/logo-name-number/',
  ]
  for (const route of updated) {
    assert.equal(getRouteLastModified(route).toISOString(), ['/soccer-teamwear-supplier-uk/', '/soccer-teamwear-supplier-usa/', '/soccer-jersey-supplier-australia/'].includes(route) ? '2026-12-17T00:00:00.000Z' : '2026-12-16T00:00:00.000Z', route)
    assert.deepEqual(getRouteLastModified(route, future), future, route)
  }
})
