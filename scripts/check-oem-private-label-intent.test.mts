import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {test} from 'node:test'

import {getV8BuyerPageContent, getV8BuyerPageMetadata} from '../lib/v8/buyer-pages.ts'

const output = process.argv.includes('--output')
const out = process.env.POXIOL_OUTPUT_DIR ?? 'out'
const read = (path: string) => readFileSync(path, 'utf8')
const page = (slug: string) => read(join(out, slug, 'index.html')).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
const text = (value: string) => value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const label = getV8BuyerPageContent('private-label-teamwear')
const meta = getV8BuyerPageMetadata('private-label-teamwear')
const oemSource = read('app/oem-odm/page.tsx')
const oem = output ? page('oem-odm') : oemSource
const privateLabel = output ? page('private-label-teamwear') : read('components/v8/PrivateLabelOptions.tsx')

test('private label search copy highlights trims and packaging while preserving approved Service copy', () => {
  const description = String(meta.description)
  assert.match(description, /neck labels, hangtags and packaging/i)
  assert.ok(description.length <= 160)
  assert.equal(meta.openGraph?.description, description)
  assert.equal(label.serviceDescription, 'Private-label teamwear for teamwear distributors, dealers, sportswear brands and custom resellers worldwide. Plan client collections, samples and repeat orders.')
  if (output) {
    assert.ok(privateLabel.includes('name="description" content="' + description + '"'))
    assert.ok(privateLabel.includes('property="og:description" content="' + description + '"'))
    assert.ok(!oem.includes('name="description" content="' + description + '"'))
  }
})

test('brand buyers can distinguish private label from development and verify one sample', () => {
  const fit = output ? text(privateLabel) : label.purpose
  assert.ok(fit.includes('Private label teamwear carries your brand'))
  assert.ok(fit.includes('OEM or ODM'))
  const checklist = text(privateLabel)
  assert.ok(checklist.includes('scan the barcode'))
  assert.ok(checklist.includes('garment size') && checklist.includes('bag'))
  assert.ok(privateLabel.includes('href="/oem-odm/"'))
  assert.ok(privateLabel.includes('href="/guides/sample-first-vs-bulk-teamwear-order/"'))
})

test('OEM and ODM answer the specification decision and connect to sport-specific buying guides', () => {
  const visible = output ? text(oem) : oem
  assert.ok(visible.includes('When should I choose OEM or ODM for teamwear?'))
  assert.ok(visible.includes('Choose OEM when your tech pack'))
  assert.ok(visible.includes('Choose ODM when you need to adapt a reference style'))
  assert.ok(visible.includes('both sides of a reversible jersey'))
  assert.ok(visible.includes('outfield and goalkeeper kits separately'))
  for (const sport of ['basketball', 'soccer', 'baseball', 'volleyball']) {
    const href = 'href="/oem-' + sport + '-apparel-manufacturer/"'
    assert.equal(oem.split(href).length - 1, 1, sport + ' OEM guidance must be linked once')
  }
})

test('OEM hero reserves space for the fixed mobile bar and both quote and question actions', () => {
  const hero = oemSource.match(/<section\b[\s\S]*?<\/section>/)?.[0] ?? ''
  assert.ok(hero.includes('pt-3 pb-16 md:pt-10'), 'Keep the first screen compact')
  assert.ok(hero.includes('mt-4 flex flex-col gap-2 sm:flex-row'), 'Stack actions on small screens and share one row on desktop')
  assert.ok(hero.includes('text-base leading-6'), 'Avoid pushing the question link behind the fixed mobile bar')
  assert.ok(hero.includes('Discuss Your OEM Project') && hero.includes('Ask a Project Question'))
})

test('narrow-screen overrides stay local to private label and OEM', () => {
  const buyers = read('components/v8/V8BuyerLandingPage.tsx')
  assert.ok(buyers.includes("const narrowLabelHero = pageId === 'private-label-teamwear'"))
  assert.ok(buyers.includes('max-[390px]:[&_h1+p]:leading-6'))
  assert.ok(buyers.includes('max-[360px]:[&_h1+p+div_a]:px-3'))
  assert.ok(buyers.includes('max-[350px]:[&_[aria-labelledby=v8-hero-title]_p:first-child]:sr-only'))
  assert.ok(buyers.includes('max-[350px]:[&_h1+p+div]:mt-2'))
  assert.ok(oemSource.includes('min-h-14 max-[360px]:px-3'))
})

if (output) {
  test('buyer links lead directly to rendered, self-canonical pages in the sitemap', () => {
    const sitemap = read(join(out, 'sitemap.xml'))
    const retired = new Set(read(join(out, '_redirects')).split(/\r?\n/).map(line => line.trim().split(/\s+/)[0]))
    for (const target of ['/oem-odm/', '/oem-basketball-apparel-manufacturer/', '/oem-soccer-apparel-manufacturer/', '/oem-baseball-apparel-manufacturer/', '/oem-volleyball-apparel-manufacturer/', '/guides/sample-first-vs-bulk-teamwear-order/']) {
      const url = 'https://www.poxiol.com' + target
      assert.ok(!retired.has(target), target)
      assert.ok(sitemap.includes('<loc>' + url + '</loc>'), target)
      assert.ok(page(target).includes('rel="canonical" href="' + url + '"'), target)
    }
  })
}
