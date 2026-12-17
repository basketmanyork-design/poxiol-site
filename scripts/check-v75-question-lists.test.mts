import assert from 'node:assert/strict'
import {test} from 'node:test'
import {contextFromPage, contextualInquiryHref} from '../lib/inquiry-context.ts'
import {questionContext, questionList, sampleRequirementsLink} from '../lib/sample-requirements.ts'
import {PRODUCT_OPTIONS, switchSampleProduct, type ProductLine} from '../lib/procurement-inquiry.ts'

const source = '/soccer-teamwear-supplier-uk/'
const entry = contextFromPage('/get-quote/', '?source=%2Fsoccer-teamwear-supplier-uk%2F&product=Soccer+Uniforms&sport=Soccer&style=home-kit')
const quote: ProductLine = {product:'Training Sets', quantity:'120', unit:'sets'}
const sample: ProductLine = {product:'Basketball Uniforms', quantity:'1', unit:'pieces', sampleStyle:'POXIOL-RP-001', bulk:{quantity:'150',unit:'sets'}}
const second: ProductLine = {product:'Training Sets', quantity:'2', unit:'sets', sampleStyle:'private art', bulk:{quantity:'30',unit:'pieces'}}
const full = {includeReferences:true, includeBulk:true}
const link = (products:ProductLine[]) => contextualInquiryHref('/contact/#contact-form', questionContext(products,entry))

test('quote to question retains the original source and current item, never the obsolete sport or style', () => {
  assert.equal(link([quote]),'/contact/?product=Training+Sets&source=%2Fsoccer-teamwear-supplier-uk%2F#contact-form')
  assert.equal(link([{...quote,product:entry.product}]),contextualInquiryHref('/contact/#contact-form',entry))
  assert.equal(questionContext([quote, sample],entry).source,source)
  assert.equal(questionContext([quote, sample],entry).product,quote.product)
  assert.equal(questionContext([sample],entry).product,sample.product)
  assert.equal(questionList([quote, sample]),'Training Sets · 120 sets\nBasketball Uniforms · 1 piece')
})

test('direct quotes do not require entry hints and all dropdown items round trip through the public contact catalogue', () => {
  for(const product of PRODUCT_OPTIONS.filter(value=>value!=='Other')) {
    const question = questionContext([{...quote,product}],{})
    const href = contextualInquiryHref('/contact/#contact-form',question)
    const url = new URL(href,'https://www.poxiol.com')
    assert.deepEqual(Object.fromEntries(url.searchParams),{product})
    assert.equal(contextFromPage(url.pathname,url.search).product,product)
  }
})

test('cleared and typed items never restore the original product or add buyer text to the link', () => {
  for (const product of ['','Other','Private label Q4711','club@example.invalid','Soccer Uniforms&notes=test','+14085550000']) {
    assert.equal(link([{...quote,product}]),'/contact/?source=%2Fsoccer-teamwear-supplier-uk%2F#contact-form')
  }
  assert.equal(link([]),link([{...quote,product:''}]))
  assert.equal(questionList([{...quote,product:'Other'},sample]),'Basketball Uniforms · 1 piece')
  assert.equal(questionList([{...quote,quantity:'001'}]),'Training Sets · 1 set')
})

test('sample details are independently opt-in and private even when both options are on', () => {
  const items = [sample,second]
  const brief = sampleRequirementsLink(items)
  assert.equal(brief.list,'Basketball Uniforms · 1 piece\nTraining Sets · 2 sets')
  assert.equal(sampleRequirementsLink(items,{includeReferences:true}).list,'Basketball Uniforms · 1 piece · Ref POXIOL-RP-001\nTraining Sets · 2 sets · Ref private art')
  assert.equal(sampleRequirementsLink(items,{includeBulk:true}).list,'Basketball Uniforms · Sample 1 piece · Estimated bulk 150 sets\nTraining Sets · Sample 2 sets · Estimated bulk 30 pieces')
  const result = sampleRequirementsLink(items,full)
  assert.equal(result.list,'Basketball Uniforms · Sample 1 piece · Ref POXIOL-RP-001 · Estimated bulk 150 sets\nTraining Sets · Sample 2 sets · Ref private art · Estimated bulk 30 pieces')
  assert.equal(brief.href,result.href)
  assert.equal(result.href,'/contact/?product=Basketball+Uniforms&source=%2Fsample-order%2F#contact-form')
})

test('current sample edits, row removal and product changes supersede older sample data', () => {
  const edited = {...second, sampleStyle:'new ref', bulk:{quantity:'1',unit:'pieces' as const}}
  assert.equal(sampleRequirementsLink([edited],full).list,'Training Sets · Sample 2 sets · Ref new ref · Estimated bulk 1 piece')
  const change = switchSampleProduct(edited,'Soccer Uniforms')
  assert.ok(change.confirm)
  assert.equal(sampleRequirementsLink([change.line],full).list,'Soccer Uniforms · Sample 2 sets')
  assert.equal(sampleRequirementsLink([change.line],full).product,'Soccer Uniforms')
  assert.equal(sampleRequirementsLink([{...second,bulk:undefined,sampleStyle:''}],full).list,'Training Sets · Sample 2 sets')
  for (const quantity of ['','0','1.5','-1','1000001','private text']) {
    assert.doesNotMatch(sampleRequirementsLink([{...second,bulk:{quantity,unit:'sets'}}],full).list,/Estimated bulk|private text/)
  }
})

test('onsite campaign fields survive product changes without old references or buyer details',()=>{
  const ref = questionContext([quote],{...entry,adsAttribution:{utm_source:'google',utm_medium:'cpc'}})
  const href = contextualInquiryHref('/contact/',ref)
  assert.match(href,/utm_source=google/)
  assert.match(href,/utm_medium=cpc/)
  assert.doesNotMatch(href,/style=|sport=|quantity|120|home-kit/)
})

test('a public gallery style survives an untouched mockup and is removed after a product change',()=>{
 const gallery=contextFromPage('/free-mockup/','?style=storm-court-basketball-set')
 assert.equal(questionContext([{...quote,product:''}],gallery).style,'storm-court-basketball-set')
 assert.equal(questionContext([quote],gallery).style,'')
 assert.equal(questionContext([{...quote,product:'Other'}],gallery).style,'')
})
