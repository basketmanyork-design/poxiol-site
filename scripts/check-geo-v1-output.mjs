import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {attributedSlugs} from './helpers/geo-attributed-slugs.mjs'

const root = process.cwd()
const read = (relativePath) => readFileSync(path.join(root, relativePath), 'utf8')
const decodeText = (value) => value
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#x27;|&#39;/g, "'")
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
const visibleText = (html) => decodeText(
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim(),
)

const nestedPersonFixture = JSON.stringify({
  '@graph': [{
    '@type': 'Article',
    author: {'@type': 'Person', '@id': 'https://example.test/#author'},
  }],
})
assert.equal(
  jsonLdNodes(`<script type="application/ld+json">${nestedPersonFixture}</script>`)
    .filter((node) => node?.['@type'] === 'Person').length,
  1,
  'JSON-LD traversal must find nested Person nodes',
)

const pages = {
  home: read('out/index.html'),
  about: read('out/about/index.html'),
  basketball: read('out/products/basketball-uniforms/index.html'),
}
const attributedPages = Object.fromEntries(
  attributedSlugs.map((slug) => [slug, read(`out/${slug}/index.html`)]),
)
const brandSummary = JSON.parse(read('public/brand.json'))
assert.equal(brandSummary.brand, 'POXIOL')
assert.equal(brandSummary.brandId, 'https://www.poxiol.com/#brand')
assert.equal(brandSummary.operatorId, 'https://www.poxiol.com/#operator')
assert.deepEqual(brandSummary.operator, {
  name: 'Quanzhou Lanren Electronic Commerce Co., Ltd.',
  legalName: 'QUANZHOU LANREN ELECTRONIC COMMERCE CO., LTD.',
  alternateName: '泉州篮人电子商务有限公司',
  relationship: 'POXIOL is a brand operated by Quanzhou Lanren Electronic Commerce Co., Ltd.',
})

function canonicalLinks(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((match) => match[0])
    .filter((tag) => /\brel=["'][^"']*\bcanonical\b[^"']*["']/i.test(tag))
    .map((tag) => tag.match(/\bhref=["']([^"']+)["']/i)?.[1])
    .filter(Boolean)
}

function visibleH1Count(html) {
  const withoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  return [...withoutScripts.matchAll(/<h1\b([^>]*)>/gi)].filter((match) => {
    const attrs = match[1] || ''
    return !/\bhidden\b/i.test(attrs) &&
      !/\baria-hidden=["']true["']/i.test(attrs) &&
      !/\bclass=["'][^"']*\bsr-only\b/i.test(attrs) &&
      !/\bstyle=["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(attrs)
  }).length
}

for (const [name, html] of Object.entries(pages)) {
  assert.equal(visibleH1Count(html), 1, `${name} must render exactly one visible H1`)
  const canonicals = canonicalLinks(html)
  assert.equal(canonicals.length, 1, `${name} must render exactly one canonical link`)
  assert.equal(new URL(canonicals[0], 'https://www.poxiol.com').host, 'www.poxiol.com', `${name} canonical host must be www.poxiol.com`)
}

// The active homepage uses HomepageOptimization, not the earlier hybrid hero.
const homeHeading = pages.home.match(/<h1\b[^>]*id="home-hero-title"[^>]*>([\s\S]*?)<\/h1>/i)
assert.equal(visibleText(homeHeading?.[1] || ''), 'Custom Teamwear for Teams, Clubs & Brands')

const aboutText = visibleText(pages.about)
for (const phrase of [
  'POXIOL is a B2B custom teamwear manufacturer specializing in basketball uniforms, soccer kits and baseball uniforms.',
  'clubs, schools, teamwear brands and distributors',
  'OEM and private label production',
  'Manufacturing Process',
  'Design Confirmation',
  'Sample Development',
  'Material Preparation',
  'Production',
  'Quality Inspection',
  'International Shipping',
]) assert.ok(aboutText.toLowerCase().includes(phrase.toLowerCase()), `About is missing GEO V1 phrase: ${phrase}`)

const basketballText = visibleText(pages.basketball)
for (const phrase of [
  'Product Overview',
  'Product Type',
  'Application',
  'Customization',
  'Production Type',
  'Suitable For',
  'Technical Specifications',
  'Fabric',
  'Printing Technology',
  'Customization Options',
  'Available Sizes',
  'MOQ',
  'Recommended For',
]) assert.ok(basketballText.includes(phrase), `basketball product page is missing GEO field: ${phrase}`)

const approvedQuestions = [
  'Is POXIOL a manufacturer or trading company?',
  'Can small teams order custom basketball uniforms?',
  // Phase 4 answers the same question once after merging GEO, legacy and CMS data.
  'Can names and numbers be customized?',
  'What information is needed for a custom uniform quote?',
]
for (const question of approvedQuestions) assert.ok(basketballText.includes(question), `visible basketball FAQ is missing: ${question}`)

function jsonLdNodes(html) {
  const roots = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
    .map((match) => JSON.parse(match[1]))
  const nodes = []
  const visited = new Set()
  const visit = (value) => {
    if (!value || typeof value !== 'object' || visited.has(value)) return
    visited.add(value)
    if (!Array.isArray(value)) nodes.push(value)
    for (const nestedValue of Object.values(value)) visit(nestedValue)
  }
  for (const rootValue of roots) visit(rootValue)
  return nodes
}

const homeNodes = jsonLdNodes(pages.home)
const brands = homeNodes.filter((node) => node?.['@type'] === 'Brand')
const organizations = homeNodes.filter((node) => node?.['@type'] === 'Organization')
assert.equal(brands.length, 1)
assert.equal(brands[0]['@id'], 'https://www.poxiol.com/#brand')
assert.equal(brands[0].name, 'POXIOL')
assert.equal(organizations.length, 1)
assert.equal(organizations[0]['@id'], 'https://www.poxiol.com/#operator')
assert.equal(organizations[0].legalName, 'QUANZHOU LANREN ELECTRONIC COMMERCE CO., LTD.')
assert.equal(organizations[0].brand?.['@id'], 'https://www.poxiol.com/#brand')
const websites = homeNodes.filter((node) => node?.['@type'] === 'WebSite')
assert.equal(websites.length, 1, 'homepage must retain one WebSite node')
assert.equal(websites[0].publisher?.['@id'], 'https://www.poxiol.com/#operator')
assert.equal(websites[0].about?.['@id'], 'https://www.poxiol.com/#brand')

const operatorStatement = 'POXIOL is a brand operated by Quanzhou Lanren Electronic Commerce Co., Ltd.'
assert.equal(aboutText.split(operatorStatement).length - 1, 1)
// Buyer V2 has five more specific actions. Other guides must retain the original CTA.
const buyerActions = {
  "custom-soccer-uniforms-for-academies": "Quote academy kits",
  "what-the-a-and-c-mean-on-a-jersey": "Ask about lettering",
  "basketball-positions-explained": "Ask about team fit",
  "volleyball-positions-explained": "Ask about jersey colors",
  "football-positions-explained": "Ask about numbering"
}
for (const [slug, html] of Object.entries(attributedPages)) {
  const text = visibleText(html)
  assert.ok(text.includes('Published by POXIOL'), `${slug} is missing POXIOL attribution`)
  assert.ok(text.includes(buyerActions[slug] ?? 'Contact POXIOL'), `${slug} is missing the scoped CTA`)
  for (const name of ['David Zhang', 'Sarah Miller', 'Michael Chen']) {
    assert.ok(!html.includes(name), `${slug} still contains ${name}`)
  }
  const people = jsonLdNodes(html).filter((node) => node?.['@type'] === 'Person')
  assert.equal(people.length, 0, `${slug} must not emit Person schema`)
  const articles = jsonLdNodes(html).filter((node) => node?.['@type'] === 'Article')
  assert.equal(articles.length, 1, `${slug} must retain one Article schema`)
  assert.equal(articles[0].author?.['@id'], 'https://www.poxiol.com/#operator')
  assert.equal(articles[0].publisher?.['@id'], 'https://www.poxiol.com/#operator')
}
for (const html of [pages.home, pages.about, pages.basketball, ...Object.values(attributedPages)]) {
  assert.doesNotMatch(html, /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/u)
}
// Align with the Core Sports quote-only schema contract, including nested nodes.
const basketballNodes = jsonLdNodes(pages.basketball)
assert.equal(basketballNodes.filter(node => node['@type'] === 'Product').length, 0)
assert.equal(basketballNodes.filter(node => node['@type'] === 'Service' && node.name === 'Custom Basketball Uniform Manufacturing').length, 1)
for (const field of ['manufacturer', 'price', 'priceCurrency', 'availability', 'aggregateRating', 'review']) {
  assert.ok(basketballNodes.every(node => !(field in node)), 'Unexpected basketball schema field ' + field)
}

const basketballFaqPages = jsonLdNodes(pages.basketball).filter((node) => node?.['@type'] === 'FAQPage')
assert.equal(basketballFaqPages.length, 1, 'basketball page must expose one FAQPage')
const schemaQuestions = basketballFaqPages.flatMap((node) => node.mainEntity || []).map((item) => item.name)
for (const question of approvedQuestions) assert.ok(schemaQuestions.includes(question), `FAQPage JSON-LD is missing: ${question}`)

const sitemap = read('out/sitemap.xml')
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
assert.ok(sitemapUrls.length > 0, 'sitemap must contain URLs')
assert.ok(sitemapUrls.every((url) => url.startsWith('https://www.poxiol.com')), 'all sitemap URLs must use the canonical www domain')

const robots = read('public/robots.txt')
for (const crawler of ['GPTBot', 'PerplexityBot', 'Google-Extended', 'ClaudeBot']) {
  assert.match(robots, new RegExp(`User-agent: ${crawler}\\r?\\nAllow: /(?:\\r?\\n|$)`), `${crawler} must be explicitly allowed`)
}

console.log('POXIOL GEO V1 rendered-output checks passed')
