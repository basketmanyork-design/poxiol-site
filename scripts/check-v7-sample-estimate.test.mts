import test from 'node:test'
import {contextFromPage} from '../lib/inquiry-context.ts'
import assert from 'node:assert/strict'
import {buildBrief,initialPlan,sampleOptions,sampleRequest} from '../lib/kit-planner.ts'
import {quoteBrief,planBrief,revisedSampleNotes,createProcurementFormData,validateProcurementFields,type ProcurementFields} from '../lib/procurement-inquiry.ts'
import {errorsForProcurementStep,firstValidationSection} from '../lib/procurement-form-steps.ts'
import {removePlanNotes,switchSampleProduct} from '../lib/procurement-inquiry.ts'

const empty={products:[{product:'',quantity:'',unit:'sets' as const}],additionalDetails:'Retain this note.'}
const soccer={...initialPlan('soccer'),quantity:'22',keepers:'2',kit:'Home and away',fabric:'Mesh'}
const sample=quoteBrief(sampleRequest(soccer,'Home shirt'))!
const applied=planBrief(empty,sample,null)!
const fields:ProcurementFields={
  company:'Test club',fullName:'Test',buyerRole:'',email:'buyer@example.invalid',whatsapp:'',
  deliveryState:'Test',deliveryCity:'Test',deliveryCountry:'US',deliveryPostalCode:'92000',postalNotApplicable:false,
  requiredDeliveryDate:'2099-01-01',organizationType:'Club',organizationUrl:'https://club.example/',
  internationalShippingConsent:true,businessUseConfirmation:true,products:applied.products,additionalDetails:applied.additionalDetails
}
const context={intent:'sample' as const,sourcePage:'/sample-order/',submissionKey:'local-test',formType:'Test'}

test('switching a linked product needs confirmation, drops estimates and sample references only on approval',()=>{
  const original={...fields.products[0],sampleStyle:'navy-crest-soccer-kit'}
  const change=switchSampleProduct(original,'Basketball Uniforms')
  assert.ok(change.confirm)
  assert.equal(original.sampleStyle,'navy-crest-soccer-kit')
  assert.equal(original.bulk?.quantity,'24')
  assert.ok(switchSampleProduct({...original,bulk:undefined},'Basketball Uniforms').confirm)
  assert.ok(switchSampleProduct({...original,sampleStyle:''},'Basketball Uniforms').confirm)
  assert.equal(switchSampleProduct(original,original.product).confirm,false)
  const updated=createProcurementFormData({...fields,products:[change.line],additionalDetails:''},context)
  assert.equal(updated.get('requested_product'),'Basketball Uniforms')
  for(const key of ['estimated_bulk_products','estimated_bulk_quantity','estimated_bulk_unit','selected_style','sample_style_references']){
    assert.equal(updated.has(key),false)
  }
})
test('removing the applied product keeps buyer notes before and after, ambiguous or edited blocks require review',()=>{
  const summary=applied.applied.summary
  assert.deepEqual(removePlanNotes(fields.additionalDetails+'\nBuyer text.',summary),{notes:empty.additionalDetails+'\nBuyer text.',review:false})
  assert.deepEqual(removePlanNotes(summary.trimStart()+'\nBuyer text.',summary.trimStart()),{notes:'Buyer text.',review:false})
  for(const notes of [fields.additionalDetails.replace('Mesh','Keep personal choice'),fields.additionalDetails+summary]){
    assert.deepEqual(removePlanNotes(notes,summary),{notes,review:true})
  }
})

test('every sample item in every buyer path keeps the planned unit and sample unit separate',()=>{
  for(const mode of ['soccer','basketball','training','teamwear','label','reorder'] as const){
    for(const quantity of ['1','500','1000000']){
      const p={...initialPlan(mode),quantity,shorts:'No shorts',training:'Top only',kit:'Jersey only'}
      for(const item of sampleOptions(p)){
        const brief=quoteBrief(sampleRequest(p,item))!
        assert.deepEqual(brief.bulk,{quantity,unit:buildBrief(p)!.unit})
        assert.equal(brief.quantity,1)
        assert.equal(brief.unit,'pieces')
      }
    }
  }
})

test('private data includes separate one-piece sample and ordered set estimate, without changing products schema',()=>{
  const form=createProcurementFormData(fields,context)
  assert.deepEqual(JSON.parse(String(form.get('products'))),[{product:'Soccer Uniforms',quantity:1,unit:'pieces'}])
  assert.deepEqual(['sample_quantity','sample_unit','estimated_bulk_product','estimated_bulk_quantity','estimated_bulk_unit'].map(k=>form.get(k)),
    ['1','pieces','Soccer Uniforms','24','sets'])
  const quote=createProcurementFormData(fields,{...context,intent:'quote'})
  assert.equal([...quote.keys()].some(k=>k.includes('estimated_bulk')||k==='sample_quantity'),false)
})

test('an edited estimate replaces stale counts and keeps personal notes and sample choice',()=>{
  const next=revisedSampleNotes(fields.additionalDetails+'\nKeep this too.',applied.applied,'bulk')
  assert.match(next.notes,/Retain this note\.\n\nSample requested: 1 piece · Home shirt/)
  assert.match(next.notes,/Mesh/)
  assert.match(next.notes,/Keep this too\.$/)
  assert.doesNotMatch(next.notes,/Estimated bulk|22 outfield|24 sets|46|Shorts:|Team 1:/)
  const revised={...fields,additionalDetails:next.notes,products:[{...fields.products[0],bulk:{quantity:'250',unit:'pieces' as const}}]}
  const form=createProcurementFormData(revised,context)
  assert.equal(form.get('estimated_bulk_quantity'),'250')
  assert.equal(form.get('estimated_bulk_unit'),'pieces')
  assert.equal(form.get('sample_quantity'),'1')
  for(const bulk of [undefined,{quantity:'',unit:'sets' as const}]){
    const cleared=createProcurementFormData({...revised,products:[{...revised.products[0],bulk}]},context)
    assert.equal([...cleared.keys()].some(k=>k.includes('estimated_bulk')),false)
  }
})

test('buyer text and team-specific draft changes are respected',()=>{
  const p={...soccer,groups:[{quantity:'10',keepers:'1',sizes:'Youth'}]}
  const multi=planBrief(empty,quoteBrief(sampleRequest(p,'Away shirt'))!,null)!
  const revised=revisedSampleNotes(multi.additionalDetails.replace('Mesh','Ask about mesh.'),multi.applied,'bulk')
  assert.ok(revised.review)
  assert.match(revised.notes,/Ask about mesh\./)
  assert.doesNotMatch(revised.notes,/35 sets|Team [12]:|32 outfield/)
  assert.equal(revisedSampleNotes(fields.additionalDetails,applied.applied,'product').notes,empty.additionalDetails)
  assert.doesNotMatch(revisedSampleNotes(fields.additionalDetails,applied.applied,'sample').notes,/1 piece/)
})

test('manual estimates trigger conflict review and multiple lines stay associated with the correct product',()=>{
  const original={...empty,products:[{...empty.products[0],bulk:{quantity:'9',unit:'sets' as const}}]}
  assert.ok(planBrief(original,sample,null)?.confirm)
  const lines=[{product:'Basketball Uniforms',quantity:'1',unit:'pieces' as const},...applied.products]
  const form=createProcurementFormData({...fields,products:lines},context)
  assert.deepEqual(JSON.parse(String(form.get('estimated_bulk_products'))),[{line:2,product:'Soccer Uniforms',quantity:24,unit:'sets'}])
  assert.equal(form.has('estimated_bulk_quantity'),false)
})

test('reject malformed or inconsistent handoff values and validate estimates at the product step',()=>{
  for(const quantity of ['0','-1','0.2','1e2','1000001','9x']){
    const bulk={quantity,unit:'sets' as const}
    assert.equal(quoteBrief({...sample,bulk}),null)
    const bad={...fields,products:[{...fields.products[0],bulk}]}
    const errors=validateProcurementFields(bad,'2026-12-15')
    assert.equal(firstValidationSection(errors),'products')
    assert.ok(errorsForProcurementStep(errors,'products')['bulk-0'])
    assert.throws(()=>createProcurementFormData(bad,context))
  }
  assert.equal(quoteBrief({...sample,bulk:{quantity:'25',unit:'sets'}}),null)
  assert.equal(quoteBrief({...sample,bulk:{quantity:'24',unit:'cartons'}}),null)
  assert.deepEqual(quoteBrief({...sample,bulk:{...sample.bulk,extra:'drop'}})?.bulk,sample.bulk)
})

test('sample references are editable, line-specific and kept out of other forms',()=>{
  const one={...fields,products:[{product:'Soccer Uniforms',quantity:'1',unit:'pieces' as const,sampleStyle:'navy-crest-soccer-kit'}]}
  const data=createProcurementFormData(one,context)
  assert.equal(data.get('selected_style'),'navy-crest-soccer-kit')
  const more=createProcurementFormData({...one,products:[...one.products,{product:'Basketball Uniforms',quantity:'1',unit:'pieces',sampleStyle:'POXIOL-RP-001'}]},context)
  assert.equal(more.has('selected_style'),false)
  assert.equal(JSON.parse(String(more.get('sample_style_references')))[1].line,2)
  assert.equal(createProcurementFormData(one,{...context,intent:'quote'}).has('sample_style_references'),false)
  assert.equal(createProcurementFormData({...one,products:[{...one.products[0],sampleStyle:' '}]},context).has('selected_style'),false)
})

test('old combination links retain the soccer enquiry without a style hint',()=>{
  const source='/products/soccer-jerseys/'
  const ctx={source,product:'Soccer Uniforms',sport:'Soccer'}
  for(const style of ['Y02 / B5 / Fabric 09','R01 / A1 / Fabric 01','POXIOL-RP-001']){
    const query=new URLSearchParams({...ctx,style}).toString()
    for(const page of ['/sample-order/','/get-quote/','/free-mockup/']){
      assert.deepEqual(contextFromPage(page,query),{...ctx,style:''})
    }
  }
})

test('sample edits keep the selected garment through unit changes, bulk edits and form encoding',()=>{
  const plan={...soccer,keeperKit:'Two full kits',shortStyle:'Separate'}
  const options=sampleOptions(plan)
  assert.ok(options.includes('Away goalkeeper shorts') && options.includes('Home shirt'))
  for(const item of options){
    const snapshot=planBrief(empty,quoteBrief(sampleRequest(plan,item))!,null)!
    let notes=snapshot.additionalDetails+'\nKeep my wording.'
    let applied=snapshot.applied
    for(const change of ['sample','sample','bulk','sample'] as const){
      const next=revisedSampleNotes(notes,applied,change)
      assert.equal(next.review,false)
      assert.ok(next.summary.includes('Sample requested: '+item+'. Subject to review.'))
      assert.doesNotMatch(next.notes,/Sample requested: 1 piece/)
      notes=next.notes
      applied={...applied,summary:next.summary}
    }
    const line={...applied.line,quantity:'2',unit:'sets' as const,bulk:undefined}
    const body=createProcurementFormData({...fields,products:[line],additionalDetails:notes},context)
    assert.ok(String(body.get('additional_details')).includes('Sample requested: '+item+'.'))
    assert.equal(body.get('sample_quantity'),'2')
    assert.equal(JSON.parse(String(body.get('products')))[0].unit,'sets')
    assert.equal(body.has('estimated_bulk_products'),false)
    for(const clean of [removePlanNotes(notes,applied.summary),revisedSampleNotes(notes,applied,'product')]){
      assert.equal(clean.notes,'Retain this note.\nKeep my wording.')
    }
  }
})
test('manually edited sample notes remain intact when the sample count changes',()=>{
  const edited=fields.additionalDetails.replace('Mesh','Please check mesh.')
  const result=revisedSampleNotes(edited,applied.applied,'sample')
  assert.ok(result.review && result.notes.includes('Please check mesh.'))
  assert.ok(result.notes.includes('Sample requested: Home shirt.'))
  const custom=edited.replace('Sample requested: 1 piece · Home shirt.', 'My custom sample instructions.')
  assert.equal(revisedSampleNotes(custom,applied.applied,'sample').notes,custom)
})
