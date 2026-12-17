import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {week3Guides, getWeek3GuideBySlug} from '../lib/week3-guides.ts'
import {pageContentHtml} from './helpers/page-content-html.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const guideModelPath = path.join(root, 'lib', 'week3-guides.ts')
assert.ok(existsSync(guideModelPath), 'Week 3 controlled guide model must exist')
const model = readFileSync(guideModelPath, 'utf8')
for (const slug of ['custom-basketball-uniform-manufacturer-guide', 'custom-soccer-kits-wholesale-guide']) {
  assert.ok(model.includes(slug), `controlled guide model must include ${slug}`)
}
const resolver = readFileSync(path.join(root, 'app', 'resources', '[slug]', 'page.tsx'), 'utf8')
assert.match(resolver, /week3|static|controlled/i, 'Resources resolver must explicitly resolve controlled Week 3 guides')
const resources = readFileSync(path.join(root, 'app', 'resources', 'page.tsx'), 'utf8')
assert.match(resources, /getArticles.*resource|new Map/, 'Resources index must merge and deduplicate controlled Week 3 guides')
const certificates = readFileSync(path.join(root, 'app', 'certificates-testing', 'page.tsx'), 'utf8')
for (const marker of ['Currently verified evidence', 'Project or order confirmation', 'Buyer requirements']) {
  assert.ok(certificates.includes(marker), `Certificates page must expose evidence tier: ${marker}`)
}
for (const slug of ['custom-basketball-uniform-manufacturer-guide', 'custom-soccer-kits-wholesale-guide']) {
  assert.ok(model.includes(slug) || resources.includes(slug) || resolver.includes(slug), `Week 3 guide ${slug} must be discoverable in source`)
}
const template = readFileSync(path.join(root, 'components', 'cms', 'ArticleTemplate.tsx'), 'utf8')
assert.match(template, /ArticleJsonLd|FAQPage|BreadcrumbList/, 'controlled guide template must emit required schemas')

const goals = [
  ['custom-basketball-uniform-manufacturer-guide', 'Custom Basketball Uniform Manufacturer Guide', '/products/basketball-uniforms/', '/faq/', ['reversible shorts', 'armholes', 'jersey size', 'number contrast', 'roster', 'packing list']],
  ['custom-soccer-kits-wholesale-guide', 'Custom Soccer Kits Wholesale Guide', '/products/soccer-jerseys/', '/quality-control-process/', ['outfield', 'goalkeeper', 'sock pairs', 'sponsor', 'home and away', 'price per player']],
]
const paragraphs = new Set()
const clean = value => value.replace(/<[^>]+>/g, ' ').replaceAll('&amp;', '&').replaceAll('&#x27;', "'").replaceAll('&#39;', "'").replaceAll('&quot;', '"').replace(/\s+/g,' ').trim()
for (const [slug, title, product, supporting, markers] of goals) {
  const guide = getWeek3GuideBySlug(slug)
  assert.equal(week3Guides.filter(item => item.slug === slug).length, 1)
  assert.equal(guide.seo.canonicalUrl, 'https://www.poxiol.com/resources/' + slug + '/')
  assert.equal(guide.title, title)
  assert.equal(guide.seo.title, title)
  assert.equal(guide.seo.focusKeyword, title)
  assert.equal(guide.author, 'POXIOL Editorial Team')
  assert.equal(guide.reviewedBy, undefined, 'Do not imply a new production review')
  assert.equal(guide.updatedAt, slug === 'custom-soccer-kits-wholesale-guide' ? '2026-12-15T00:00:00.000Z' : '2026-12-13T00:00:00.000Z')
  assert.equal(guide.publishedAt, undefined, 'Do not infer the missing original publication date')
  assert.equal(guide.faqs.length, 4)
  const sections = guide.sections.flatMap(section => section.content)
  for (const paragraph of [...sections, ...guide.faqs.map(faq => faq.answer)]) {
    assert.ok(!paragraphs.has(paragraph), slug + ' repeats a purchasing paragraph or FAQ answer: ' + paragraph)
    paragraphs.add(paragraph)
  }
  const copy = sections.join(' ').toLowerCase()
  for (const marker of markers) assert.ok(copy.includes(marker), slug + ' must address ' + marker)
  assert.doesNotMatch(copy, /\$\s*\d|\b\d+\s*(?:days?|weeks?)\b|\bguaranteed\b/i)
  const destinations = [...guide.relatedProducts,...guide.relatedCategories,...guide.relatedArticles,guide.cta,guide.secondaryCta].map(link=>link.href)
  for (const href of [product, supporting, '/certificates-testing/', '/guides/b2b-sourcing-faq/', '/get-quote/', '/free-mockup/']) assert.ok(destinations.includes(href))
  if (process.argv.includes('--output')) {
    const html = readFileSync(path.join(root, 'out', 'resources', slug, 'index.html'), 'utf8')
    const visible = pageContentHtml(html)
    const text = clean(visible)
    for (const href of destinations) {
      const contextual = slug === 'custom-soccer-kits-wholesale-guide' && ['/get-quote/','/free-mockup/'].includes(href)
      const suffix = href === '/get-quote/' ? '#quote-form' : '#free-mockup-form'
      const target = contextual ? href + '?product=Soccer+Uniforms&amp;sport=Soccer&amp;source=%2Fresources%2Fcustom-soccer-kits-wholesale-guide%2F' + suffix : href
      assert.ok(visible.includes('href="' + target + '"'), 'missing ' + target)
    }
    for (const marker of markers) assert.ok(text.toLowerCase().includes(marker))
    const nodes = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].flatMap(match => JSON.parse(match[1]))
    const article = nodes.find(item=>item['@type']==='Article')
    assert.equal(article.dateModified, guide.updatedAt)
    assert.equal(article.reviewedBy, undefined)
    assert.equal(article.datePublished, undefined)
    assert.doesNotMatch(text, /Reviewed by POXIOL Production Team|Week 3 procurement guide/i)
    for (const type of ['Article', 'FAQPage', 'BreadcrumbList']) assert.equal(nodes.filter(item=>item['@type']===type).length, 1)
    const faqs = nodes.find(item=>item['@type']==='FAQPage').mainEntity.map(item=>({question:item.name,answer:item.acceptedAnswer.text}))
    assert.deepEqual(faqs, guide.faqs)
    for (const faq of faqs) assert.ok(text.includes(faq.question) && text.includes(faq.answer))
  }
}
console.log('Week 3 guide contracts passed')
