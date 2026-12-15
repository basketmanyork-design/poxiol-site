import assert from 'node:assert/strict'
import {test} from 'node:test'
import {createProcurementFormData,validateProcurementFields,type ProcurementFields} from '../lib/procurement-inquiry.ts'
import {ProjectInquiryRequestError,sendProjectInquiry} from '../lib/project-inquiry-request.ts'

// The payload builder validates against the real calendar. Keep these examples in the future.
const futureDate = new Date(Date.now() + 30 * 86400000).toISOString().slice(0,10)
const base:ProcurementFields={fullName:'Test Buyer',buyerRole:'Team / School / Club',company:'TEST Club',email:'buyer@example.invalid',whatsapp:'',products:[{product:'Soccer Uniforms',quantity:'25',unit:'sets'}],requiredDeliveryDate:futureDate,deliveryCountry:'US',deliveryPostalCode:'02108',postalNotApplicable:false,additionalDetails:'',organizationType:'',organizationUrl:'',deliveryState:'',deliveryCity:'',internationalShippingConsent:false,businessUseConfirmation:false}
const today='2026-09-15'

test('optional narrative and attachment are not required for a purchasing inquiry',()=>{
  assert.deepEqual(validateProcurementFields(base,today),{})
  const data=createProcurementFormData(base,{intent:'mockup',formType:'TEST',sourcePage:'/free-mockup/',submissionKey:'test-key'})
  assert.equal(data.get('additional_details'),null)
  assert.equal(data.get('delivery_postal_code'),'02108')
  assert.equal(data.get('required_delivery_date'),futureDate)
})
test('email-only and WhatsApp-only submissions both validate; neither contact fails',()=>{
  assert.deepEqual(validateProcurementFields({...base,email:'',whatsapp:'+447700900000'},today),{})
  const whatsapp=createProcurementFormData({...base,email:'',whatsapp:'+447700900000'},{intent:'project',formType:'TEST',sourcePage:'/',submissionKey:'test-key',preferredContactMethod:'whatsapp'})
  assert.equal(whatsapp.get('preferred_contact_method'),'whatsapp')
  assert.equal(whatsapp.get('email'),null)
  assert.equal(whatsapp.get('whatsapp'),'+447700900000')
  assert.ok(validateProcurementFields({...base,email:'',whatsapp:''},today).contact)
})
test('exact quantity, in-hand date, country and postal code are required',()=>{
  const errors=validateProcurementFields({...base,products:[{product:'Soccer Uniforms',quantity:'',unit:'sets'}],requiredDeliveryDate:'',deliveryCountry:'',deliveryPostalCode:''},today)
  for(const key of ['quantity-0','requiredDeliveryDate','deliveryCountry','deliveryPostalCode']) assert.ok(errors[key],key)
  assert.ok(validateProcurementFields({...base,requiredDeliveryDate:'2026-02-29'},today).requiredDeliveryDate)
})
test('explicit no-postal-code choice preserves status; edited product is the current purchase',()=>{
  const data=createProcurementFormData({...base,products:[{product:'Warm-Up Wear',quantity:'12',unit:'pieces'}],postalNotApplicable:true,deliveryPostalCode:''},{intent:'quote',formType:'TEST',sourcePage:'/get-quote/',originPage:'/products/soccer-jerseys/',entryProduct:'Soccer Uniforms',submissionKey:'test-key'})
  assert.equal(data.get('postal_code_status'),'not_applicable')
  assert.equal(data.get('requested_product'),'Warm-Up Wear')
  assert.equal(data.get('entry_product_reference'),'Soccer Uniforms')
  assert.equal(data.get('originPage'),'/products/soccer-jerseys/')
  assert.deepEqual(JSON.parse(String(data.get('products'))),[{product:'Warm-Up Wear',quantity:12,unit:'pieces'}])
})
test('a 2xx error body or missing acceptance does not create a success',async()=>{
  for(const payload of [{ok:false,errors:[{message:'bad'}]},{},{ok:true,errors:'not accepted'},{ok:true,errors:[{message:'rejected'}]}]){
    await assert.rejects(sendProjectInquiry('https://example.invalid',new FormData(),async()=>new Response(JSON.stringify(payload),{status:200})),(error:unknown)=>error instanceof ProjectInquiryRequestError && error.unconfirmed)
  }
  const accepted=await sendProjectInquiry('https://example.invalid',new FormData(),async()=>new Response(JSON.stringify({ok:true,id:'server_abc12345'}),{status:200}))
  assert.equal(accepted.reference,'server_abc12345')
})
test('mockup and sample guidance stay adjacent to the right stages, with a separate homepage question path',async()=>{
  const {readFileSync} = await import('node:fs')
  const home = readFileSync('components/home-optimization/HomepageOptimization.tsx','utf8')
  const form = readFileSync('components/forms/ProcurementContactForm.tsx','utf8')
  assert.match(home.split('id="product-discovery"')[0],/homeInquiry\('\/contact\/'\)[^>]*>Ask a Question/)
  assert.match(form,/\/contact\/#contact-form[^>]*target="_blank"[^>]*>Ask us a question first/)
  assert.match(form,/Keep this tab open to retain your entries\./)
  assert.doesNotMatch(form,/\bYour draft\b/i)
  assert.match(form,/intent\s*===\s*'sample'.{0,140}review.{0,120}international shipping/i)
})
