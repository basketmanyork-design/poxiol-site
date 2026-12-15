import test from 'node:test'
import assert from 'node:assert/strict'
import {contextFromPage, contextualInquiryHref, contextualWhatsAppHref} from '../lib/inquiry-context.ts'
import {entryMode, initialPlan, buildBrief, sampleOptions, sampleRequest} from '../lib/kit-planner.ts'
import {planBrief, quoteBrief} from '../lib/procurement-inquiry.ts'

const training = '/products/training-wear/'
const running = '/products/running-track-uniforms/'
const site = 'https://www.poxiol.com'
const warm = 'Warm-Up Wear'
test('brief handoff accepts only the two public buyer categories and no extra fields', () => {
  const line = {product:'Basketball Uniforms',quantity:100,unit:'sets',summary:'Check the labels'}
  for (const buyerRole of ['Team / School / Club','Brand / Reseller']) {
    assert.deepEqual(quoteBrief({...line,buyerRole,unrelated:'private'}), {...line,buyerRole})
  }
  for (const buyerRole of [null,'','Other Business Buyer','arbitrary', ['Brand / Reseller']]) {
    assert.deepEqual(quoteBrief({...line,buyerRole}),line)
  }
})
const selection = '?product=Warm-Up+Wear'
const choices = [
  ['/products/soccer-jerseys/', '', 'Soccer Uniforms'],
  ['/products/basketball-uniforms/', '', 'Basketball Uniforms'],
  ['/custom-baseball-softball-uniforms/', '', 'Baseball Softball Uniforms'],
  [training, '', 'Training Sets'],
  [running, '', 'Running & Track Uniforms'],
  [training, selection, warm],
]

for (const [path, search, product] of choices) {
  test(product + ' keeps its product from the shared catalogue through direct inquiry and reload', () => {
    const context = contextFromPage(path, search)
    assert.equal(context.product, product)
    for (const route of ['/sample-order/', '/get-quote/', '/free-mockup/', '/contact/']) {
      // The server supplies source only. InquiryLink merges the hydrated selection.
      const base = contextualInquiryHref(route,{source:path})
      const url = new URL(contextualInquiryHref(base,context),site)
      assert.equal(url.searchParams.get('product'),product)
      assert.equal(url.searchParams.get('source'),path)
      assert.deepEqual(contextFromPage(route,url.search),context)
    }
  })
}

test('legacy running links use the published option and never rewrite an unrelated product', () => {
  const query = '?product=Running+Track+Uniforms&source='
  assert.equal(contextFromPage('/sample-order/',query+running).product,'Running & Track Uniforms')
  assert.equal(contextFromPage('/get-quote/',query+training).product,'Running Track Uniforms')
  assert.equal(contextFromPage('/get-quote/','?product=Training+Wear&source='+training).product,'Training Sets')
})

test('a single exact selection on the training route is required and no visitor text is forwarded', () => {
  for (const bad of [selection+'&product=Training+Sets',selection+'&product=Warm-Up+Wear',
    '?product=warm-up+wear','?product=Warm-Up+Wear+X','?product=Other','?product=Soccer+Uniforms']) {
    assert.equal(contextFromPage(training,bad).product,'Training Sets')
  }
  assert.equal(contextFromPage(running,selection).product,'Running & Track Uniforms')
  const context = contextFromPage(training,selection+'&email=private&style=home-kit&source=/&sport=Soccer')
  assert.deepEqual(context,{product:warm,source:training,style:'',sport:''})
  const link = new URL(contextualWhatsAppHref('https://wa.me/8613055646888',context))
  assert.match(link.searchParams.get('text')!,/Warm-Up Wear/)
  assert.doesNotMatch(link.search,/private|home-kit|Soccer/)
  assert.equal(contextFromPage(training,'').product,'Training Sets')
})

test('warm-up plan, sample and quotation preserve manual edits, units and chosen range', () => {
  const plan = {...initialPlan(entryMode('training', warm), warm),quantity:'42',unit:'pieces' as const}
  assert.equal(plan.mode,'teamwear')
  const brief = quoteBrief(buildBrief(plan))!
  assert.deepEqual([brief.product,brief.quantity,brief.unit],[warm,42,'pieces'])
  const sample = sampleRequest(plan,sampleOptions(plan)[0])
  assert.equal(sample?.product,warm)
  assert.equal(sample?.quantity,1)
  const empty = {products:[{product:warm,quantity:'',unit:'sets' as const}],additionalDetails:''}
  const applied = planBrief(empty,brief,null,warm)!
  assert.equal(applied.confirm,false)
  assert.deepEqual(applied.products,[{product:warm,quantity:'42',unit:'pieces'}])
  const changed = {products:[{product:'Soccer Uniforms',quantity:'2',unit:'sets' as const}],additionalDetails:'Existing notes'}
  const next = planBrief(changed,brief,applied.applied,warm)!
  assert.equal(next.confirm,true)
  assert.deepEqual(next.products[0],changed.products[0])
  assert.match(next.additionalDetails,/^Existing notes/)
  assert.equal(buildBrief({...plan,product:'Training Sets'})?.product,'Training Sets')
  assert.equal(initialPlan('teamwear','arbitrary').product,'Other')
  assert.equal(entryMode('training','Training Sets'),'training')
  assert.equal(entryMode('basketball',warm),'basketball')
})
