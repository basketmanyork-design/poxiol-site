import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import test from 'node:test'
import {getCaseStudyBySlug} from '../lib/case-studies.ts'
import {getResourceBySlug} from '../lib/resources-data.ts'
import {SAMPLE_ORDER_FAQS, withSampleOrderFaqs} from '../lib/v8/conversion-faqs.ts'
import {getSampleProgramClaimWording} from '../lib/governance/claims.ts'
import type {CmsArticle, CmsPage} from '../lib/cms/types.ts'
import type {CmsPortableTextNode} from '../lib/cms/portableText.ts'

const school = 'school-athletics-multi-sport-program'
const guide = 'custom-teamwear-moq-production-time'
const unsafeSchool = /United States|United Kingdom|\bUK\b|300 sets|800 pieces|(?:28|30) days|school received|POXIOL supported/i
const unsafeMoq = /sample minimum is (?:one|1) set|produce one set|MOQ\s*:?\s*1 set|(?:2–3|7–12) working days|after project approval after/i

test('only the school example drops conflicting countries, order figures and outcome claims', () => {
  const example = getCaseStudyBySlug(school)
  assert.ok(example)
  assert.doesNotMatch(JSON.stringify(example), unsafeSchool)
  assert.equal(example.country, '')
  assert.match(example.overview, /basketball.*volleyball.*training/i)
  assert.equal(getCaseStudyBySlug('australia-soccer-club-kit-project')?.country, 'Australia')
})

test('the legacy guide and sample FAQ separate sampling, reviewed eligibility, shipping and bulk minimums', () => {
  const guideText = JSON.stringify(getResourceBySlug(guide))
  assert.doesNotMatch(guideText, unsafeMoq)
  assert.match(guideText, /international shipping/i)
  assert.match(guideText, /bulk minimum/i)
  const sample = SAMPLE_ORDER_FAQS.map(faq => faq.answer).join(' ')
  assert.ok(sample.includes(getSampleProgramClaimWording()))
  assert.match(sample, /applicant pays international shipping/i)
  assert.match(sample, /bulk minimum/i)
})

test('targeted CMS policy repairs split spans while retaining unrelated content and FAQs', async () => {
  const {reviewMoqGuide} = await import('../lib/cms/sample-policy.ts')
  const body: CmsPortableTextNode[] = [
    {_key: 'moq-direct', _type: 'block', children: [{text: 'For custom teamwear, the sample '}, {text: 'minimum is one set.'}]},
    {_key: 'moq-sample-1', _type: 'block', children: [{text: 'Submit requirements, approve the mockup, produce one set, review the sample.'}]},
    {_key: 'unrelated', _type: 'block', children: [{text: 'Keep this detail.'}]},
  ]
  const original: CmsArticle = {slug: guide, title: 'MOQ', intro: '', excerpt: '', articleType: 'resource', eyebrow: '', references: [], relatedArticles: [], relatedCaseStudies: [], relatedCategories: [], relatedProducts: [], displayOrder: 1, seo: {title: 'MOQ', description: ''}, sections: [], bodyBlocks: structuredClone(body), body: 'The sample minimum is one set.', faqs: [
    {question: 'How is sample timing confirmed?', answer: 'Old timing.'},
    {question: 'How is sample timing confirmed?', answer: 'Another timing.'},
    {question: 'Can we send artwork?', answer: 'Please do.'},
  ]}
  const other = {...original, slug: 'sports-uniform-fabric-guide'}
  assert.equal(reviewMoqGuide(other), other)
  const reviewed = reviewMoqGuide(original)
  assert.equal(reviewed.updatedAt?.slice(0, 10), '2026-12-13')
  assert.equal(reviewMoqGuide({...original, updatedAt: '2027-01-04'}).updatedAt, '2027-01-04')
  assert.doesNotMatch(JSON.stringify(reviewed), unsafeMoq)
  assert.match(reviewed.body, /international shipping/i)
  assert.match(reviewed.body, /Keep this detail/)
  assert.deepEqual(reviewed.faqs.map(faq => faq.question), ['How is sample timing confirmed?', 'Can we send artwork?'])
  assert.deepEqual(original.bodyBlocks, body)
})

test('sample hero presents the review and shipping conditions before the application CTA', () => {
  const page = withSampleOrderFaqs({
    description: 'Test fabric, fit and print quality before bulk production.',
    sections: [{type: 'richText', body: 'Sample Shipping timing is confirmed for the destination and project requirements.'}],
    seo: {description: 'Sample information'},
  } as CmsPage, SAMPLE_ORDER_FAQS)
  assert.match(page.description, /eligibility review/i)
  assert.match(page.description, /applicant pays international shipping/i)
  assert.doesNotMatch(page.sections[0].body || '', /Sample Shipping timing/)
})

test('known FAQ claims are qualified without changing unrelated CMS answers', async () => {
  const {reviewBuyerFaq} = await import('../lib/cms/sample-policy.ts')
  const unrelated = {question: 'What is the club brief?', answer: 'Share the roster.'}
  assert.equal(reviewBuyerFaq(unrelated), unrelated)
  for (const question of [
    'What fabric GSM is recommended for professional basketball uniforms?',
    'What is the acceptable size tolerance for custom sportswear?',
    'Can POXIOL support custom neck tags and branded packaging?',
    'How do I know if a teamwear supplier is a real factory?',
    'Does POXIOL provide factory audit reports?',
  ]) {
    const reviewed = reviewBuyerFaq({question, answer: 'Unverified answer'})
    assert.equal(reviewed.question, question)
    assert.doesNotMatch(reviewed.answer, /unverified answer|maximum durability|not considered a manufacturing defect|real factories typically|retail-ready|provide factory inspection details/i)
  }
})

if (process.argv.includes('--output')) {
  const html = (route: string) => readFileSync(join(process.env.POXIOL_OUTPUT_DIR || 'out', route, 'index.html'), 'utf8')
  const text = (page: string) => page.replace(/<script\b(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  test('school detail, metadata, schema, list and all related cards stay evidence-neutral', () => {
    const detail = text(html('projects/' + school))
    assert.match(detail, /Planning Scenario/)
    assert.doesNotMatch(detail, unsafeSchool)
    const cards = [html('projects'), html('resources/' + guide)].flatMap(page => [...page.matchAll(/<a\b[^>]*href="\/projects\/school-athletics-multi-sport-program\/"[^>]*>[\s\S]*?<\/a>/g)])
    assert.ok(cards.length)
    for (const [card] of cards) assert.doesNotMatch(text(card), unsafeSchool)
  })
  test('all four public routes distinguish sample fees from bulk minimums and shipping', () => {
    for (const route of ['', 'resources/' + guide, 'sample-order', 'faq']) {
      const page = text(html(route))
      assert.doesNotMatch(page, unsafeMoq, route)
      assert.match(page, /applicant pays international shipping/i, route)
      assert.match(page, /bulk minimum/i, route)
    }
  })
}
