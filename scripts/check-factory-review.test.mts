import assert from 'node:assert/strict'
import {test} from 'node:test'
import {factoryQuestions,reviews} from '../lib/factory-review.ts'
import {contextFromPage,contextualInquiryHref} from '../lib/inquiry-context.ts'
import {submitGeneralInquiry} from '../lib/general-inquiry.ts'

for (const [mode,group] of Object.entries(reviews)) test('Only selected '+mode+' questions carry over, without files or private worksheet values',async()=>{
  const review=group.topics.map(t=>t[0]).join(',')
  const target=new URL(contextualInquiryHref('/contact/',{product:group.product,source:group.source,review}), 'https://www.poxiol.com')
  const parsed=contextFromPage(target.pathname,target.search)
  assert.equal(parsed.source,group.source)
  assert.equal(parsed.product,group.product)
  assert.equal(parsed.review,review)
  assert.deepEqual([...target.searchParams.keys()],['product','source','review'])
  assert.equal(factoryQuestions(parsed.source,parsed.review!),group.topics.map(t=>t[2]).join('\n'))
  assert.equal(contextFromPage(target.pathname,target.search+'&review=limit').review,undefined)
  for (const text of ['invalid',review+',invalid',review+','+review,'', '5551234567','mail@example.invalid']) {
    assert.equal(factoryQuestions(parsed.source,text),'')
    assert.equal(contextFromPage('/contact/','?source='+encodeURIComponent(group.source)+'&review='+encodeURIComponent(text)).review,undefined)
  }
  for (const other of Object.values(reviews)) if(other.source!==parsed.source)assert.equal(factoryQuestions(other.source,review),'')
  let received:Record<string,FormDataEntryValue>={}
  const submissionId='9c7e7b40-efee-48fe-b01b-65e7be990131'
  await submitGeneralInquiry({email:'demo@example.invalid',fullName:'',message:'My edited question',_gotcha:''},
    {endpoint:'https://example.invalid/',submissionId,sourcePage:'/contact/',inquiryContext:{...parsed,product:''}},async(_url,init)=>{
      received=Object.fromEntries((init!.body as FormData).entries())
      return Response.json({ok:true})
    })
  assert.equal(received.message,'My edited question')
  assert.equal(received.originPage,parsed.source)
  assert.equal(received.submission_key,submissionId)
  assert.equal(received.requested_product,undefined)
  assert.equal(received.review,undefined)
  assert.ok(Object.values(received).every(v=>typeof v==='string'))
})

test('Delivery destination, roster, arbitrary references and tracking details do not follow an inquiry',()=>{
  const target=contextFromPage('/get-quote/','?product=Soccer+Uniforms&source=%2Fsoccer-teamwear-supplier-uk%2F&country=GB&player=John&style=9999999999&review=scope')
  assert.deepEqual(target,{source:'/soccer-teamwear-supplier-uk/',product:'Soccer Uniforms',sport:'',style:''})
  assert.equal(contextFromPage('/contact/','?source=https://example.invalid/certificates-testing/&review=scope').review,undefined)
})
