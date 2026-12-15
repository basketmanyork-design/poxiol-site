import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as procurement from '../lib/procurement-inquiry.ts'
import {submitGeneralInquiry} from '../lib/general-inquiry.ts'
import {contextFromPage, contextualInquiryHref} from '../lib/inquiry-context.ts'

const soccer = {product:'Soccer Uniforms', quantity:24, unit:'sets', summary:'24 kits, including two keeper kits.'}
const blank = {products:[{product:'', quantity:'', unit:'sets'}], additionalDetails:''}

test('accept only complete, controlled planner briefs without trimming data to fit', () => {
  for (const input of [null, 1, {}, ...[
    {product:'Email me'}, {quantity:0}, {quantity:'30'}, {quantity:1.5}, {quantity:1000001},
    {unit:'orders'}, {summary:' '}, {summary:'a'.repeat(4001)}, {summary:123},
  ].map(extra=>({...soccer,...extra}))]) {
    assert.equal(procurement.quoteBrief(input), null)
  }
  for (const product of procurement.PRODUCT_OPTIONS) {
    const input = {...soccer, product}
    assert.deepEqual(procurement.quoteBrief({...input, extra:'discard'}),input)
  }
})

test('update the planner line in place while retaining manual notes and manual product rows', () => {
  const current = {...blank,additionalDetails:'Use the club crest.'}
  const first = procurement.planBrief(current,soccer,null)
  assert.equal(first.confirm,false)
  assert.equal(first.products.length,1)
  assert.equal(first.products[0].quantity,'24')
  assert.equal(first.additionalDetails,'Use the club crest.\n\n'+soccer.summary)
  const manual = {product:'Warm-Up Wear', quantity:'3', unit:'pieces'}
  const next = procurement.planBrief({...first,products:[...first.products,manual]}, {...soccer, quantity:25,summary:'25 kits'}, first.applied)
  assert.equal(next.confirm,false)
  assert.deepEqual(next.products,[{product:'Soccer Uniforms',quantity:'25',unit:'sets'},manual])
  assert.equal(next.additionalDetails,'Use the club crest.\n\n25 kits')
  assert.deepEqual(current,{...blank,additionalDetails:'Use the club crest.'})
})

test('manual changes require confirmation and a full text area never loses existing notes', () => {
  const first=procurement.planBrief(blank,soccer,null)
  const changed={products:[{...first.products[0], quantity:'30'}],additionalDetails:'My own plan.'}
  const next=procurement.planBrief(changed,soccer,first.applied)
  assert.equal(next.confirm,true)
  assert.equal(next.products[0].quantity,'30')
  assert.equal(next.products[1].quantity,'24')
  assert.equal(next.additionalDetails,'My own plan.\n\n'+soccer.summary)
  assert.equal(procurement.planBrief({...blank,additionalDetails:'a'.repeat(3999)},soccer,null),null)
})

test('optional scope details travel only in the private inquiry payload',async()=>{
  const sent=[]
  const fields={message:'How do we start?',email:'buyer@example.invalid',fullName:'',_gotcha:''}
  const submit=extras=>submitGeneralInquiry({...fields,...extras},{endpoint:'https://example.invalid/test',sourcePage:'/contact/'},async(url,options)=>{
    sent.push(options.body)
    return new Response('{"ok":true}')
  })
  await submit({topic:'Distribution & resale',estimatedSets:'50-99'})
  assert.equal(sent[0].get('project_topic'),'Distribution & resale')
  assert.equal(sent[0].get('estimated_sets'),'50-99')
  assert.equal(sent[0].has('leadPriority'),false)
  await submit({topic:'unapproved',estimatedSets:'arbitrary'})
  assert.equal(sent[1].has('project_topic'),false)
  assert.equal(sent[1].has('estimated_sets'),false)
  assert.equal(sent[1].get('message'),fields.message)
})

test('question link preserves allowlisted entry only, including on mockup and quote',()=>{
  for(const path of ['/free-mockup/','/get-quote/']){
    const context=contextFromPage(path,'?source=%2Fproducts%2Fsoccer-jerseys%2F&product=Soccer+Uniforms&buyer=sentinel')
    const url=new URL(contextualInquiryHref('/contact/#contact-form',context),'https://www.poxiol.com')
    assert.equal(url.hash,'#contact-form')
    assert.deepEqual(Object.fromEntries(url.searchParams),{product:'Soccer Uniforms',source:'/products/soccer-jerseys/'})
  }
})
