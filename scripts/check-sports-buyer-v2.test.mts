import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {getCoreSport, resolveCoreSportGeoDetails} from '../lib/core-sports.ts'
import {GEO_V1} from '../lib/geo-v1.ts'
import {getSportsPageBySlug} from '../lib/sports-pages.ts'
import {pageContentHtml} from './helpers/page-content-html.mjs'

const read = (path: string) => readFileSync(path, 'utf8')
const soccer = getCoreSport('soccer')
const basketball = getCoreSport('basketball')
assert.match(soccer.seoTitle, /wholesale soccer kits/i)
assert.match(soccer.seoDescription, /shirts.*goalkeeper.*printing/i)
assert.ok(soccer.searchIntentLinks?.some(link => link.href === '/oem-soccer-apparel-manufacturer/' && /develop an OEM soccer jersey/i.test(link.title)))
assert.ok(soccer.customization.some(link => link.href === '/private-label-teamwear/' && /neck label.*hangtag/i.test(link.description)))
assert.doesNotMatch(JSON.stringify(soccer.searchIntentLinks), /private label soccer jersey manufacturer/i)
assert.match(JSON.stringify(soccer.problems), /soccer kit suppliers.*per player/i)
assert.match(basketball.hero.description, /each team/i)
assert.match(JSON.stringify(basketball.productCards), /separate roster.*youth and adult/i)
assert.ok(basketball.productCards.some(card => card.href === '/guides/basketball-uniform-size-guide/'))
assert.ok(basketball.productCards.some(card => card.href === '/oem-basketball-apparel-manufacturer/'))

const {prepareTrainingWear} = await import('../lib/training-wear.ts')
const base = getSportsPageBySlug('products/training-wear')!
const other = getSportsPageBySlug('products/hoodies-jackets')!
assert.equal(prepareTrainingWear(null), null)
assert.equal(prepareTrainingWear(other), other)
const cards = ['Warm Up Jackets', 'Training Tops', 'Team Travel Suits', 'Tracksuits'].map(label => ({
  title: 'Training Wear ' + label,
  description: 'Performance training shirt with lightweight moisture-wicking fabric, raglan sleeves, and custom sublimation.',
}))
const original = {...base, noIndex: true, productTypes: cards, features: cards}
const pristine = structuredClone(original)
const current = prepareTrainingWear(original)!
assert.deepEqual(original, pristine, 'Do not mutate the CMS record')
assert.equal(current.noIndex, true)
assert.equal(current.heroImage, original.heroImage)
assert.deepEqual(current.productTypes.map(item => item.title), cards.map(item => item.title))
assert.equal(new Set([...current.productTypes, ...current.features].map(item => item.description)).size, 8)
assert.equal(current.productTypes.filter(item => /moisture-wicking/.test(item.description)).length, 1)
assert.match(current.productTypes[1].description, /ask.*moisture-wicking.*sample/i)
assert.match(current.productTypes[3].description, /jacket.*pants.*separately/i)
assert.match(current.faqs[0].answer, /minimum.*style.*colou?r/i)
assert.ok(current.checklist?.items.some(item => /jacket.*pants/i.test(item)))
assert.ok(current.checklist?.items.some(item => /moisture-wicking.*ask.*each piece/i.test(item)))
assert.ok(current.relatedGuides?.some(item => item.href === '/fabric-guide/'))
const revised = {...cards[0], description: 'New approved product description.'}
assert.deepEqual(prepareTrainingWear({...original, productTypes: [revised]})?.productTypes, [revised])
const withheld = prepareTrainingWear({...original, productTypes: [], features: []})!
assert.deepEqual([withheld.productTypes, withheld.features], [[], []])
assert.deepEqual(prepareTrainingWear(current), current)
const view = read('components/sports/SportsLandingPage.tsx')
assert.match(view, /compactHero \? undefined : productLabel/, 'Training links inherit the selected product from the shared page')
assert.match(view, /compactHero && <TrainingChoice \/>/)
assert.match(view, /contextualInquiryHref\('\/sample-order\/', inquiry\)/)
assert.match(view, /table-fixed/)
assert.ok(current.procurementTable.some(row => row.item === 'Minimum order'))
assert.ok(current.procurementTable.some(row => row.item === 'Production type'))

const baseball = getCoreSport('baseball')
for (const sport of [soccer, baseball]) {
  const {overview, specifications} = sport.geoDetails
  assert.ok([...overview, ...specifications].every(row => row.value !== GEO_V1.product.missingValue))
  assert.deepEqual(specifications.map(row => row.label), GEO_V1.product.specificationLabels)
  assert.equal(new Set(specifications.map(row => row.value)).size, 6)
  assert.ok(specifications.every(row => /ask/i.test(row.value)))
}
assert.match(soccer.geoDetails.specifications.find(row => row.label === 'MOQ')!.value, /squad.*colourway.*size range.*count together.*first order.*goalkeeper.*reorders/i)
assert.match(baseball.geoDetails.specifications.find(row => row.label === 'Available Sizes')!.value, /waist.*inseam/i)
assert.equal(current.faqs.filter(row => /one part of a team tracksuit/.test(row.question)).length, 1)
const projected = resolveCoreSportGeoDetails('basketball', basketball.geoDetails)
assert.match(projected.specifications.find(row => row.label === 'Printing Technology')!.value, /each side.*showing through/)
assert.match(projected.specifications.find(row => row.label === 'MOQ')!.value, /reversible.*top-ups/i)
const supplied = {...basketball.geoDetails, specifications: [{label: 'MOQ', value: 'Reviewed by purchasing'}]}
assert.deepEqual(resolveCoreSportGeoDetails('basketball', supplied).specifications, supplied.specifications)

if (process.argv.includes('--output')) {
  const html = (slug: string) => pageContentHtml(read('out/products/' + slug + '/index.html')).replace(/<script\b[\s\S]*?<\/script>/gi, '')
  const training = html('training-wear')
  const text = training.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
  assert.doesNotMatch(text, /Youth Basketball Teams|GEO Product Summary|AEO Summary|Performance training shirt with lightweight/)
  assert.match(text, /moisture-wicking.*sample/i)
  assert.match(text, /price per set/i)
  assert.match(training, /href="\/get-quote\/\?product=Training\+Sets&amp;source=%2Fproducts%2Ftraining-wear%2F#quote-form"/)
  assert.match(training, /href="\/fabric-guide\/"/)
  assert.match(training, /href="\/sample-order\/\?product=Training\+Sets/)
  assert.match(training, /<table\b[^>]*table-fixed/)
  const football = html('soccer-jerseys')
  assert.match(football, /href="\/oem-soccer-apparel-manufacturer\/"/)
  assert.match(football, /href="\/private-label-teamwear\/"/)
  assert.match(football, /soccer kit suppliers/i)
  const hoops = html('basketball-uniforms')
  assert.match(hoops, /href="\/guides\/basketball-uniform-size-guide\/"/)
  assert.match(hoops, /href="\/oem-basketball-apparel-manufacturer\/"/)
  assert.match(hoops, /separate roster/i)
  const diamonds = pageContentHtml(read('out/custom-baseball-softball-uniforms/index.html')).replace(/<script\b[\s\S]*?<\/script>/gi, '')
  for (const page of [training, football, hoops, diamonds]) {
    for (const slug of ['fabric-options', 'logo-name-number']) assert.ok(page.includes('href="/customization/' + slug + '/"'), slug)
  }
  for (const page of [football, hoops, diamonds]) {
    const section = page.match(/Technical Specifications[\s\S]*?<\/table>/i)?.[0]
    assert.ok(section)
    assert.ok(!section.includes(GEO_V1.product.missingValue))
  }
  assert.doesNotMatch(football, /private label soccer jersey manufacturer/i)
  assert.match(football, /Can several squads share a wholesale soccer kit minimum/)
  assert.match(hoops, /opposite print showing through the lighter fabric/)
  assert.match(diamonds, /pants-only minimum/)
  assert.match(training, /one part of a team tracksuit/)
}
console.log('Sports buyer V2 ' + (process.argv.includes('--output') ? 'source and export' : 'source') + ' checks passed')
