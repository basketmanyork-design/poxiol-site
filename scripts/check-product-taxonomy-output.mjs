import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const html = readFileSync('out/products/index.html', 'utf8')
const visible = html
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim()

const sports = [
  'Soccer',
  'Basketball',
  'Track & Field',
  'Badminton',
  'Volleyball',
  'Baseball & Softball',
  'Ice Hockey',
  'American Football',
  'Rugby',
  'Tennis',
  'Cricket',
  'Golf',
]
const scenarios = ['Match Day', 'Warm-Up & Training', 'Off-Field & Travel']

assert.equal((html.match(/<h1\b/gi) || []).length, 1)
assert.match(visible, /Browse by Sport/)
assert.match(visible, /Browse by Wearing Scenario/)
for (const label of [...sports, ...scenarios]) {
  assert.match(visible, new RegExp(label.replace(/&/g, '&(?:amp;)?')))
}
assert.match(visible, /Product construction, material, quantity and timing are confirmed after the project brief is reviewed\./)
assert.doesNotMatch(visible, /Nike|Adidas|Puma|Under Armour/i)
assert.match(html, /motion-reduce:transition-none/)
assert.match(html, /motion-reduce:transform-none/)
assert.equal((html.match(/data-product-scene=/g) || []).length, 15)
assert.equal((html.match(/\/images\/product-discovery\//g) || []).length >= 15, true)

for (const id of ['sports', 'scenarios']) assert.match(html, new RegExp(`id="${id}"`))
for (const id of [
  'sport-track-field',
  'sport-badminton',
  'sport-volleyball',
  'sport-ice-hockey',
  'sport-american-football',
  'sport-rugby',
  'sport-tennis',
  'sport-cricket',
  'sport-golf',
  'scenario-match-day',
  'scenario-warm-up-training',
  'scenario-off-field-travel',
]) {
  assert.match(html, new RegExp(`id="${id}"`), `Missing precise discovery anchor ${id}`)
}

const header = html.match(/<header\b[\s\S]*?<\/header>/i)?.[0] || ''
assert.match(header, /aria-label="Products menu"/, 'Desktop navigation must expose the grouped Products menu.')
for (const label of [...sports, ...scenarios]) {
  assert.match(header, new RegExp(label.replace(/&/g, '&(?:amp;)?')), `Products menu is missing ${label}`)
}
for (const href of [
  '/products/basketball-uniforms/',
  '/products/soccer-jerseys/',
  '/custom-baseball-softball-uniforms/',
]) {
  assert.ok(html.includes(`href="${href}"`), `Missing mature link ${href}`)
}

assert.match(
  html,
  /<a\b[^>]*href="\/products\/team-accessories\/"[^>]*>[\s\S]*?View Custom Team Accessories[\s\S]*?<\/a>/i,
  'Off-Field & Travel must expose the approved contextual Team Accessories link.',
)

const quoteLinks = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)]
  .map((match) => new URL(match[1].replace(/&amp;/g, '&'), 'https://www.poxiol.com'))
  .filter((url) => url.pathname === '/get-quote/' && url.searchParams.get('source') === '/products/')
assert.ok(quoteLinks.some((url) => url.searchParams.get('sport') === 'Rugby'))
assert.ok(quoteLinks.some((url) => url.searchParams.get('sport') === 'American Football'))

const schemas = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
  .map((match) => JSON.parse(match[1]))
const collection = schemas.find((schema) => schema['@type'] === 'CollectionPage')
assert.deepEqual(
  collection?.mainEntity?.itemListElement?.map((item) => item.url),
  [
    'https://www.poxiol.com/products/soccer-jerseys/',
    'https://www.poxiol.com/products/basketball-uniforms/',
    // Track & Field now has a landing page, so it joins the canonical list in
    // taxonomy order instead of being listed as a project-review anchor.
    'https://www.poxiol.com/products/running-track-uniforms/',
    'https://www.poxiol.com/custom-baseball-softball-uniforms/',
    'https://www.poxiol.com/products/rugby-uniforms/',
    'https://www.poxiol.com/products/cricket-uniforms/',
  ],
)
const faqSchema = schemas.find((schema) => schema['@type'] === 'FAQPage')
const faqNames = faqSchema?.mainEntity?.map((item) => item.name) || []
const visibleFaqs = [...html.matchAll(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi)]
  .map((match) => match[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim())
  .filter((name) => faqNames.includes(name))
assert.deepEqual(faqNames, visibleFaqs)

console.log('POXIOL dual-dimension Products output checks passed.')
