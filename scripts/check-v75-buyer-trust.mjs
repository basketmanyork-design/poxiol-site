import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(resolve(root, file), 'utf8')
const isOutput = process.argv.includes('--output')
const internal = /Core Product Page|Main Commercial Page|authority page|without duplicating|GEO Product Summary|PRODUCT_VISUALIZATION|Verified Media Gate|applies only when the buyer names/i
for (const file of [
  'app/[slug]/page.tsx', 'app/certificates-testing/page.tsx', 'components/core-sports/CoreSportLandingPage.tsx',
  'components/sections/GeoV1Sections.tsx', 'components/v8/V8AuthorityPage.tsx',
]) assert.doesNotMatch(read(file), internal, file)
const directory = read('public/llms.txt')
assert.doesNotMatch(directory, /project records presented|www\.poxiol\.com\/sports\//i)
assert.match(directory, /five illustrative buying scenarios/i)
assert.match(directory, /custom-soccer-kits-wholesale-guide\/.*12-player/)
assert.match(read('lib/v8/phase4.ts'), /\/certificates-testing\/#factory-check/)
const market = read('app/certificates-testing/page.tsx')
assert.match(market, /Destination requirements[\s\S]*16 CFR Part 303[\s\S]*Regulation \(EU\) No 1007\/2011[\s\S]*Additional buyer tests[\s\S]*AATCC TM 8/)
console.log('Buyer trust source checks passed.')

if (isOutput) {
  const {parse} = createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
  const html = route => parse(read('out' + route + 'index.html'))
  const normalize = value => value.replace(/\s+/g, ' ').trim()
  assert.equal(read('out/llms.txt').replaceAll('\r',''), directory.replaceAll('\r',''))
  const targets = new Set(Array.from(directory.matchAll(/\]\((https:\/\/www\.poxiol\.com\/[^)]*)\)/g), m => new URL(m[1]).pathname))
  for (const route of targets) {
    const canonical = html(route).querySelector('link[rel=canonical]')?.getAttribute('href')
    assert.equal(canonical, 'https://www.poxiol.com' + route, 'Directory canonical for ' + route)
  }
  const routes = Array.from(read('out/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), m => new URL(m[1]).pathname)
  assert.ok(routes.length >= 88)
  const owners = [
    ['/products/soccer-jerseys/', /shirts, shorts and full kits/],
    ['/products/basketball-uniforms/', /single-sided and reversible/],
    ['/custom-baseball-softball-uniforms/', /jerseys, pants and team lettering/],
  ]
  const purchasePaths = new Set()
  for (const route of routes) {
    const doc = html(route)
    doc.querySelectorAll('script,style,header,footer,template').forEach(node => node.remove())
    assert.doesNotMatch(doc.text, internal, route)
    for (const label of doc.querySelectorAll('p').filter(p => normalize(p.text) === 'Uniform options')) {
      const block = label.parentNode
      const href = block.querySelector('a')?.getAttribute('href')
      const entry = owners.find(([owner]) => owner === href)
      assert.ok(entry, route + ' needs the matching product destination')
      assert.match(block.querySelector('h2').text, entry[1], route)
      purchasePaths.add(route)
    }
  }
  assert.ok(purchasePaths.size >= 11, 'Review buyer-specific product handoffs')
  const factory = html('/factory/')
  assert.ok(factory.querySelector('a[href="/certificates-testing/#factory-check"]'))
  assert.ok(html('/custom-baseball-softball-uniforms/').querySelector('figure')?.text.includes('Product visualization'))
  const certificates = html('/certificates-testing/')
  assert.equal(certificates.querySelectorAll('#factory-check').length, 1)
  const schema = certificates.querySelectorAll('script[type="application/ld+json"]').map(s => JSON.parse(s.text)).find(s => s['@type'] === 'FAQPage')
  assert.ok(schema?.mainEntity.length >= 5)
  const qa = certificates.querySelectorAll('details').filter(d => d.querySelector('summary') && d.querySelector('p'))
  for (const q of schema.mainEntity) {
    const question = qa.find(d => normalize(d.querySelector('summary').text).startsWith(q.name))
    assert.ok(question, q.name)
    assert.equal(normalize(question.querySelector('p').text), q.acceptedAnswer.text, q.name)
  }
  console.log('Buyer trust output checks passed.', {pages:routes.length, directoryTargets:targets.size, buyerLinks:purchasePaths.size, faq:schema.mainEntity.length})
}
