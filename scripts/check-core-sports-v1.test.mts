import assert from 'node:assert/strict'
import {pageContentHtml} from './helpers/page-content-html.mjs'
import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const outputMode = process.argv.includes('--output')
const read = (file: string) => readFileSync(path.join(root, file), 'utf8')
const baseUrl = 'https://www.poxiol.com'

const owners = [
  {
    id: 'basketball',
    route: '/products/basketball-uniforms/',
    file: 'app/products/basketball-uniforms/page.tsx',
    h1: 'Custom Basketball Uniform Manufacturer for Distributors and Brands',
    terms: ['Jersey and Shorts', 'Front and Back', 'Reversible', 'Names and Numbers', 'Sample Review', 'Quality Control', 'Reorders', 'Private Label'],
  },
  {
    id: 'soccer',
    route: '/products/soccer-jerseys/',
    file: 'app/products/soccer-jerseys/page.tsx',
    h1: 'Custom Soccer Jerseys, Kits and Uniforms for Wholesale Programs',
    terms: ['Custom Soccer Jerseys and Full Kits for Wholesale Programs', 'Full Soccer Kit', 'Goalkeeper', 'Team Crest', 'Sample Approval', 'Manufacturing', 'Quality Control', 'Packaging'],
  },
  {
    id: 'baseball',
    route: '/custom-baseball-softball-uniforms/',
    file: 'app/custom-baseball-softball-uniforms/page.tsx',
    h1: 'Custom Baseball Uniform Manufacturer for Distributors and Brands',
    terms: ['Baseball Jersey', 'Baseball Pants', 'Full Baseball Uniform', 'Front and Back', 'Player Numbers', 'Sample Review', 'Manufacturing', 'Quality Control'],
  },
] as const

assert.equal(existsSync(path.join(root, 'lib/core-sports.ts')), true, 'Missing shared Core Sports data layer.')
assert.equal(existsSync(path.join(root, 'components/core-sports/CoreSportLandingPage.tsx')), true, 'Missing reusable Core Sport landing page.')

const coreSource = read('lib/core-sports.ts')
const compositionSource = read('components/core-sports/CoreSportLandingPage.tsx')
const specTable = read('components/sections/GeoV1Sections.tsx')
const sharedHero = read('components/v8/V8Hero.tsx')
assert.match(sharedHero, /data-mobile-inquiry-hero=\{[^}]+\}[^>]*>\s*<PrimaryButton/, 'A visible sports CTA group must suppress the duplicate mobile inquiry bar')
const sportsHero = read('components/sports/SportsLandingPage.tsx')
assert.match(sportsHero, /data-mobile-inquiry-hero=\{[^}]+\}[^>]*>\s*<PrimaryButton/, 'Training wear inquiries must not be hidden by cookie and quick-action bars')
assert.ok(specTable.includes('table-fixed') && specTable.includes('[overflow-wrap:anywhere]'), 'Narrow sports tables must wrap both columns within the viewport')
for (const owner of owners) {
  assert.ok(coreSource.includes(owner.route), 'Missing canonical owner: ' + owner.route)
  assert.match(read(owner.file), /CoreSport|BasketballV8LandingPage/, owner.route + ' must use the approved reusable composition.')
}

for (const component of ['V8Hero', 'BuyerProblems', 'SolutionCards', 'DesignJourney', 'SampleApproval', 'ManufacturingTimeline', 'QualityControl', 'FAQSection', 'FinalCTA']) {
  assert.match(compositionSource, new RegExp('<' + component + '\\b'), 'Core Sport composition must reuse ' + component + '.')
}
for (const schema of ['BreadcrumbSchema', 'ServiceSchema', 'FAQSchema']) {
  assert.match(compositionSource, new RegExp(schema), 'Core Sport composition must output ' + schema + '.')
}
assert.doesNotMatch(compositionSource, /\bProductSchema\b/, 'Quote-only Core Sports pages must not declare Product rich-result eligibility.')
assert.match(compositionSource, /schema=\{false\}/, 'Visible FAQ and FAQPage JSON-LD must share the same data.')

const soccerSource = coreSource.slice(coreSource.indexOf("id: 'soccer'"), coreSource.indexOf("id: 'baseball'"))
assert.doesNotMatch(soccerSource, /basketball/i, 'Soccer data must not contain Basketball template residue.')

const {getCoreSport} = await import('../lib/core-sports.ts')
const soccer = getCoreSport('soccer')
const {SEO033_BASKETBALL_CONTENT} = await import('../lib/seo-growth/seo-033-content.ts')
const orderText = JSON.stringify(SEO033_BASKETBALL_CONTENT).toLowerCase()
for (const term of ['jersey only', 'reversible shorts', 'both sides', 'youth and adult', 'size chart', 'sample fees', 'shipping', 'previous design']) {
  assert.ok(orderText.includes(term), 'Missing basketball decision detail ' + term)
}
const kitText = JSON.stringify(soccer.productCards).toLowerCase()
for (const term of ['shirt only', 'shirt and shorts', 'custom socks', 'goalkeeper', 'quantities', 'youth and adult', 'authorised']) {
  assert.ok(kitText.includes(term), 'Missing football kit option ' + term)
}
assert.match(soccer.hero.description, /complete kits with socks/i)
assert.match(soccer.faqs.find(item => item.id === 'soccer-reorder-faq')!.answer, /mid-season.*previous design.*sizes.*quantities.*fabric/i)
assert.equal(soccer.seoTitle, 'Soccer Jersey Supplier & Wholesale Soccer Kits | POXIOL')
assert.equal(soccer.seoDescription, 'Wholesale soccer kits for distributors, brands and custom resellers. Choose custom shirts and goalkeeper kits, then compare printing and sample costs.')
assert.equal(soccer.hero.title, 'Custom Soccer Jerseys, Kits and Uniforms for Wholesale Programs')
assert.equal(soccer.hero.description, 'Order custom soccer jerseys on their own, with shorts, or as complete kits with socks. Distributors, brands, custom resellers and clubs can share their size breakdown, artwork and delivery destination, along with any private-label requirements. List goalkeeper kits separately so they can be reviewed alongside the outfield kits.')
assert.equal(soccer.productSummaryTitle, 'Custom Soccer Jerseys and Full Kits for Wholesale Programs')
assert.deepEqual(soccer.secondaryKeywords, [
  'soccer jersey',
  'soccer kit manufacturer',
  'soccer jersey manufacturer',
  'custom soccer kits',
  'custom soccer uniforms',
  'soccer kit supplier',
  'soccer jersey supplier',
  'soccer kits wholesale',
])

const soccerSearchIntentLinks = (soccer as unknown as {searchIntentLinks?: readonly Record<string, string>[]}).searchIntentLinks
assert.deepEqual(soccerSearchIntentLinks, [
  {id: 'soccer-wholesale-guide', audience: 'Supplier comparison', title: 'Wholesale Soccer Kit Sourcing', description: 'Compare supplier evaluation, samples, specifications and quality verification before requesting a quote.', href: '/resources/custom-soccer-kits-wholesale-guide/', ctaLabel: 'Read Wholesale Soccer Kit Guide'},
  {id: 'soccer-buying-guide', audience: 'Product planning', title: 'Soccer Jersey Buying Guide', description: 'Review kit components, customization, artwork, sizing and order information before preparing the project brief.', href: '/soccer-jersey-buying-guide/', ctaLabel: 'Soccer Jersey Buying Guide'},
  {id: 'soccer-oem', audience: 'Product development', title: 'Develop an OEM Soccer Jersey', description: 'Send a reference sample or artwork and your size chart. Agree who prepares the pattern, revises the artwork and approves the fit.', href: '/oem-soccer-apparel-manufacturer/', ctaLabel: 'Plan an OEM soccer jersey range'},
  {id: 'soccer-usa', audience: 'United States', title: 'Soccer Teamwear Supplier USA', description: 'Continue to the market page for USA clubs, academies, schools, distributors and sports organizations.', href: '/soccer-teamwear-supplier-usa/', ctaLabel: 'View USA Soccer Teamwear'},
  {id: 'soccer-uk', audience: 'United Kingdom', title: 'Soccer Teamwear Supplier UK', description: 'Continue to the market page for clubs, academies, schools and distributors in England, Scotland and Wales.', href: '/soccer-teamwear-supplier-uk/', ctaLabel: 'View UK Soccer Teamwear'},
  {id: 'soccer-australia', audience: 'Australia', title: 'Soccer Jersey Supplier Australia', description: 'Continue to the market page for Australian clubs, schools, leagues and distributors.', href: '/soccer-jersey-supplier-australia/', ctaLabel: 'Soccer Jersey Supplier Australia'},
])
assert.match(compositionSource, /sport\.searchIntentLinks/, 'Soccer sourcing paths must render from the approved shared data contract.')

const buyerData = read('lib/v8/buyer-pages.ts')
for (const owner of owners) assert.ok(buyerData.includes(owner.route), 'Buyer pages must link to ' + owner.route)
assert.match(read('app/[slug]/page.tsx'), /getPseoCoreSportLink/, 'Core sport guides and long-tail pages must link back to their owner URL.')

assert.match(read('app/sitemap.ts'), /custom-baseball-softball-uniforms/, 'Baseball primary URL must be in the sitemap source.')
assert.match(read('public/_redirects'), /^\/custom-basketball-uniforms\/ \/products\/basketball-uniforms\/ 301$/m, 'Approved Basketball HTTP 301 must remain unchanged.')
assert.equal(existsSync(path.join(root, 'app/products/baseball-uniforms/page.tsx')), false, 'Do not create a duplicate Baseball commercial route.')
assert.equal(existsSync(path.join(root, 'app/custom-basketball-uniform-manufacturer/page.tsx')), false, 'Do not create a duplicate Basketball commercial route.')

const productManifest = JSON.parse(read('content/product-visualization/assets.json')) as Array<{assetId: string; classification: string; recommendedPages: string[]}>
for (const assetId of ['PV-SOCCER-001', 'PV-BASEBALL-001']) {
  const asset = productManifest.find((item) => item.assetId === assetId)
  assert.equal(asset?.classification, 'PRODUCT_VISUALIZATION', assetId + ' classification changed.')
}
assert.ok(productManifest.find((item) => item.assetId === 'PV-SOCCER-001')?.recommendedPages.includes('/products/soccer-jerseys/'), 'Soccer visualization must be approved for the Soccer pillar.')
assert.ok(productManifest.find((item) => item.assetId === 'PV-BASEBALL-001')?.recommendedPages.includes('/custom-baseball-softball-uniforms/'), 'Baseball visualization must be approved for the Baseball pillar.')

const realManifest = JSON.parse(read('content/real-production/manifest/assets.json')) as {assets: Array<{sport: string; verificationStatus: string}>}
assert.ok(realManifest.assets.every((asset) => asset.sport === 'basketball'), 'Do not invent Soccer or Baseball real-production evidence.')
assert.ok(realManifest.assets.every((asset) => asset.verificationStatus !== 'PRODUCT_VISUALIZATION'), 'Product visualizations must never enter the real-production manifest.')

const {getPublicProofAssets} = await import('../lib/v8/media.ts')
const verified = (id: string) => ({id, kind: 'image' as const, url: '/' + id + '.webp', alt: id, verified: true})
assert.deepEqual(getPublicProofAssets([]), [], 'Zero verified assets must hide the public proof section.')
assert.equal(getPublicProofAssets([verified('one')]).length, 1)
assert.equal(getPublicProofAssets([verified('one'), verified('two')]).length, 2)
assert.equal(getPublicProofAssets([verified('one'), verified('two'), verified('three')]).length, 3)
assert.equal(getPublicProofAssets([{...verified('unsafe'), verified: false}]).length, 0, 'Unverified media must not pass the public proof selector.')

if (outputMode) {
  const sitemap = read('out/sitemap.xml')
  const titles = new Set<string>()

  for (const owner of owners) {
    const html = read('out' + owner.route + 'index.html')
    const visibleHtml = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    const visibleText = visibleHtml.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
    const h1s = [...visibleHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((match) => match[1].replace(/<[^>]+>/g, '').trim())
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1].replace(/&amp;/g, '&') || ''
    const canonicalTags = [...html.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi)]
    const canonical = canonicalTags[0]?.[0].match(/href=["']([^"']+)["']/i)?.[1]

    assert.deepEqual(h1s, [owner.h1], owner.route + ' must have exactly one approved H1.')
    assert.equal(canonicalTags.length, 1, owner.route + ' must have one canonical.')
    assert.equal(canonical, baseUrl + owner.route)
    assert.ok(title.length > 20)
    assert.equal(titles.has(title), false, 'Duplicate Core Sports title: ' + title)
    titles.add(title)
    assert.ok(sitemap.includes('<loc>' + baseUrl + owner.route + '</loc>'), owner.route + ' must be in sitemap.')

    for (const term of owner.terms) assert.ok(visibleText.includes(term), owner.route + ' is missing: ' + term)
    for (const href of ['/customization/', '/sample-order/', '/manufacturing/', '/quality-control-process/', '/get-quote/']) {
      const links = [...visibleHtml.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(match=>new URL(match[1].replace(/&amp;/g,'&'),baseUrl))
      assert.ok(links.some(link=>link.origin===baseUrl && link.pathname===href), owner.route + ' is missing link ' + href)
    }

    const schemas = [...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
      .flatMap((match) => {
        const parsed = JSON.parse(match[1])
        const roots = Array.isArray(parsed) ? parsed : [parsed]
        return roots.flatMap((rootValue) => [rootValue, ...(Array.isArray(rootValue?.['@graph']) ? rootValue['@graph'] : [])])
      })
    const requiredSchemaTypes = ['BreadcrumbList', 'Service', 'FAQPage']
    for (const type of requiredSchemaTypes) assert.ok(schemas.some((schema) => schema['@type'] === type), owner.route + ' is missing ' + type + ' schema.')
    assert.equal(schemas.filter((schema) => schema['@type'] === 'Product').length, 0, owner.route + ' must not claim Product rich-result eligibility.')
    assert.equal(schemas.filter((schema) => schema['@type'] === 'BreadcrumbList').length, 1, owner.route + ' must output exactly one BreadcrumbList.')
    const breadcrumb = schemas.find((schema) => schema['@type'] === 'BreadcrumbList')
    assert.deepEqual(breadcrumb.itemListElement, [
      {'@type': 'ListItem', position: 1, name: 'Home', item: baseUrl + '/'},
      {'@type': 'ListItem', position: 2, name: 'Products', item: baseUrl + '/products/'},
      {'@type': 'ListItem', position: 3, name: owner.h1, item: baseUrl + owner.route},
    ], owner.route + ' breadcrumb hierarchy changed.')
    const faqSchema = schemas.find((schema) => schema['@type'] === 'FAQPage')
    const faqSections = [...pageContentHtml(visibleHtml).matchAll(/<section\b[^>]*aria-labelledby="v8-faq-title"[^>]*>([\s\S]*?)<\/section>/gi)]
    assert.equal(faqSections.length, 1, owner.route + ' must contain exactly one labelled FAQ section.')
    const visibleFaqs = [...faqSections[0][1].matchAll(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi)].map((match) => match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())
    assert.deepEqual(faqSchema.mainEntity.map((item: {name: string}) => item.name), visibleFaqs, owner.route + ' FAQ and schema must match.')
    const answers = [...faqSections[0][1].matchAll(/<\/summary>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
      .map(([, text]) => text.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>'))
    assert.equal(schemas.filter((schema) => schema['@type'] === 'FAQPage').length, 1)
    assert.deepEqual(faqSchema.mainEntity.map((item: {acceptedAnswer: {text: string}}) => item.acceptedAnswer.text), answers, owner.route + ' FAQ answers must match verbatim.')
    const hero = visibleHtml.match(/<section\b[^>]*aria-labelledby="v8-hero-title"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? ''
    assert.match(hero, /data-mobile-inquiry-hero="true"/, 'Hide duplicate floating actions while the ' + owner.id + ' hero buttons are visible')
    if (owner.id === 'basketball' || owner.id === 'soccer') {
      assert.doesNotMatch(visibleText, /GEO Product Summary|PRODUCT_VISUALIZATION/)
      assert.match(visibleHtml, /<table[^>]*table-fixed[^>]*>[\s\S]*?<th[^>]*>Specification<\/th>/)
      const quote = [...hero.matchAll(/href="(\/get-quote\/\?[^"]+)"/g)].map(([, url]) => new URL(url.replaceAll('&amp;', '&'), baseUrl))
      assert.equal(quote.length, 1)
      assert.equal(quote[0].searchParams.get('product'), owner.id === 'basketball' ? 'Basketball Uniforms' : 'Soccer Uniforms')
      assert.equal(quote[0].searchParams.get('source'), owner.route)
      assert.equal(quote[0].hash, '#quote-form')
      if (owner.id === 'basketball') {
        for (const stage of ['full-set', 'fabric', 'collar']) {
          assert.ok(hero.includes('href="#basketball-sample-' + stage + '"'))
          assert.equal(visibleHtml.split('id="basketball-sample-' + stage + '"').length, 2)
        }
        const gallery = visibleHtml.match(/<section\b[^>]*id="basketball-sample"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? ''
        const photos = [...gallery.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(([, src]) => src)
        const approved = JSON.parse(read('content/real-production/manifest/assets.json')).assets
          .filter((photo: {sampleId: string}) => photo.sampleId === 'POXIOL-RP-001')
          .map((photo: {publicPath: string}) => photo.publicPath)
        assert.deepEqual(photos, approved, 'Retain every approved sample photo in its original gallery order')
        assert.ok(visibleHtml.includes('href="/guides/custom-basketball-uniform-cost-factors/"'))
      } else {
        assert.doesNotMatch(visibleHtml, /POXIOL-RP-001/)
        assert.equal((visibleHtml.match(/data-club-kit-topic=/g) ?? []).length, 9)
      }
    }
  }

  assert.match(read('out/products/training-wear/index.html'), /data-mobile-inquiry-hero="true"/)
  const soccerHtml = read('out/products/soccer-jerseys/index.html')
  for (const residue of ['Basketball Solutions', 'Basketball Uniform Format', 'Youth Basketball Teams']) {
    assert.doesNotMatch(soccerHtml, new RegExp(residue, 'i'), 'Soccer output contains Basketball residue: ' + residue)
  }

  const previewRoutes = [
    '/',
    '/products/basketball-uniforms/',
    '/products/soccer-jerseys/',
    '/custom-baseball-softball-uniforms/',
    '/youth-team-uniforms/',
    '/school-teamwear/',
    '/club-teamwear-program/',
    '/private-label-teamwear/',
    '/customization/',
    '/free-mockup/',
    '/get-quote/',
    '/sample-order/',
  ] as const
  for (const route of previewRoutes) {
    const outputFile = route === '/' ? 'out/index.html' : 'out' + route + 'index.html'
    const visibleHtml = read(outputFile).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    assert.doesNotMatch(visibleHtml, /Verified production visual pending/i, route + ' must hide unverified public proof placeholders.')
  }
}

console.log('POXIOL Core Sports V1 ' + (outputMode ? 'output' : 'source') + ' checks passed.')
