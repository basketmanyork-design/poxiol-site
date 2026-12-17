import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {highIntentGuides} from '../lib/high-intent-guides.js'
import {getRouteLastModified} from '../lib/sitemap-freshness.ts'

test('cost guide points at a real breakdown, never an empty home fragment', () => {
  const guide = highIntentGuides.find(guide => guide.slug === 'custom-basketball-uniform-cost-factors')
  assert.deepEqual(guide.relatedArticles.find(link => link.href.endsWith('#quote-breakdown')),
    {href:'#quote-breakdown',label:'View the Quote Breakdown'})
  assert.equal(guide.sections.filter(section => section.title === 'What an Itemized Quotation Should Include').length, 1)
  assert.ok(!JSON.stringify(highIntentGuides).includes('/#pricing'))
})

test('the dedicated search groups keep private paths out without changing training preferences', () => {
  const groups = readFileSync('public/robots.txt','utf8').trim().split(/\r?\n\s*\r?\n/)
  const rules = agent => groups.find(group => group.split(/\r?\n/).includes('User-agent: '+agent))
  const blocks = group => group.match(/^Disallow: .+$/gm) || []
  for (const agent of ['OAI-SearchBot','PerplexityBot']) {
    assert.deepEqual(blocks(rules(agent)),blocks(rules('*')))
    assert.match(rules(agent),/^Allow: \/$/m)
  }
  for (const agent of ['GPTBot','ClaudeBot','Google-Extended']) assert.deepEqual(blocks(rules(agent)),[])
})

test('buyer copy dates advance selectively and never supersede later CMS revisions', () => {
  for (const route of ['/','/products/basketball-uniforms/','/products/soccer-jerseys/', '/sample-order/',
    '/guides/custom-basketball-uniform-cost-factors/','/private-label-teamwear/','/oem-odm/','/free-mockup/',
    '/resources/','/projects/','/projects/school-athletics-multi-sport-program/','/faq/','/resources/custom-teamwear-moq-production-time/']) {
    const planner = ['/sample-order/','/oem-odm/','/products/basketball-uniforms/','/products/soccer-jerseys/','/private-label-teamwear/','/free-mockup/'].includes(route)
    assert.equal(getRouteLastModified(route).toISOString().slice(0,10),['/sample-order/', '/products/soccer-jerseys/'].includes(route) ? '2026-12-17' : ['/resources/', '/projects/','/projects/school-athletics-multi-sport-program/', '/oem-odm/', '/products/basketball-uniforms/', '/private-label-teamwear/'].includes(route) ? '2026-12-16' : planner ? '2026-12-15' : '2026-12-13',route)
    const later = new Date('2027-01-01')
    assert.deepEqual(getRouteLastModified(route,later),later)
  }
  assert.equal(getRouteLastModified('/soccer-jersey-supplier-australia/').toISOString().slice(0,10),'2026-12-17')
  assert.equal(getRouteLastModified('/about/').toISOString().slice(0,10),'2026-12-13')
})
