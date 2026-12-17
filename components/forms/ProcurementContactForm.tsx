'use client'

import {Suspense,useEffect,useRef,useState} from 'react'
import {useSearchParams} from 'next/navigation'
import {contextFromPage,contextualInquiryHref,type InquiryContext} from '@/lib/inquiry-context'
import {useInquiryContext} from '@/components/useInquiryContext'
import {createLeadEventContext,type FormEventDetails,type LeadFormId} from '@/lib/analytics/core'
import {recordAppliedPlan,transferPlannerTag,trackFileSelect,trackFileUpload,trackFormStart,trackFormStepComplete,trackFormStepView,trackFormSubmit,trackFormValidationError,trackLead,trackSampleApplicationSubmitted,trackSampleFormStart} from '@/lib/analytics/client'
import {DELIVERY_COUNTRIES,PRODUCT_OPTIONS,quoteBrief,planBrief,type AppliedBrief,type QuoteBrief,createProcurementFormData,sampleQualificationFieldsFromProcurement,validateProcurementFields,type ProcurementFields,type ProductLine} from '@/lib/procurement-inquiry'
import {PROCUREMENT_FORM_STEPS,errorsForProcurementStep,firstValidationSection,type ProcurementFormStep} from '@/lib/procurement-form-steps'
import {ProjectInquiryRequestError,sendProjectInquiry} from '@/lib/project-inquiry-request'
import {requireContactFormEndpoint,type V8ConversionIntent} from '@/lib/v8/leads'
import {normalizeSampleOrganizationUrl,sampleRegionRequired,SAMPLE_ORGANIZATION_TYPES,validateSampleQualification} from '@/lib/v8/sample-qualification'
import {CopyProductList,SampleRequirementsLink} from './SampleRequirementsLink'
import {questionContext,questionList} from '@/lib/sample-requirements'
import {PrivacyStatusLink} from '../legal/PrivacyStatusLink'
import {listenForSampleReview} from '@/lib/sample-handoff'
import {revisedSampleNotes,removePlanNotes,switchSampleProduct,type BulkEstimate} from '@/lib/procurement-inquiry'

const blank: ProcurementFields = {fullName:'',buyerRole:'',company:'',email:'',whatsapp:'',products:[{product:'',quantity:'',unit:'sets'}],requiredDeliveryDate:'',deliveryCountry:'',deliveryPostalCode:'',postalNotApplicable:false,additionalDetails:'',organizationType:'',organizationUrl:'',deliveryState:'',deliveryCity:'',internationalShippingConsent:false,businessUseConfirmation:false}
const input = 'min-h-12 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime-500'
const label = 'mb-1 block text-sm font-bold text-neutral-950'
const errorStyle = 'mt-1 text-sm font-semibold text-red-700'
const validationNotice = 'Please review the highlighted fields. Your entries are still here.'

// Same-page navigation only changes the query. Keep the static form mounted
// (and any work in progress intact) while Next updates the buyer hint.
function HomeBuyerHint({onChange}:{onChange:(role:string)=>void}) {
  const search = useSearchParams()
  const role = contextFromPage('/', search?.toString() || '').buyerRole || ''
  useEffect(() => { onChange(role) }, [role,onChange])
  return null
}

function DeliveryQuestion({context,products}:{context:InquiryContext;products?:ProductLine[]}) {
  const reference = products ? questionContext(products,context) : context
  const list = products ? questionList(products) : ''
  return <div className="mb-4 mt-3 min-w-0 text-sm leading-6 text-neutral-700">
    <p>
      Still deciding on your delivery date?{' '}
      <a href={contextualInquiryHref('/contact/#contact-form',reference)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold text-green-800 underline underline-offset-4">Ask us a question first</a>.
      {' '}Opens in a new tab{products && reference.product ? ' with ' + reference.product + ' prefilled' : ''}. Keep this tab open to retain your entries.
    </p>
    {list && <CopyProductList list={list} />}
  </div>
}

export type ProcurementContactFormProps = {intent: V8ConversionIntent;formId: LeadFormId;title: string;subtitle: string;formType: string;ctaText: string;showTitle?: boolean;publicEmail?: string;whatsappHref?: string;privacyPolicyApproved: boolean}

export default function ProcurementContactForm({intent,formId,title,subtitle,formType,ctaText,showTitle=true,publicEmail='sales@poxiol.com',whatsappHref='https://wa.me/8613055646888',privacyPolicyApproved}: ProcurementContactFormProps) {
  const [fields,setFields] = useState<ProcurementFields>(blank)
  const [contactMode,setContactMode] = useState<''|'email'|'whatsapp'>('')
  const [addOtherContact,setAddOtherContact] = useState(false)
  const [file,setFile] = useState<File|null>(null)
  const [errors,setErrors] = useState<Record<string,string>>({})
  const [message,setMessage] = useState('')
  const [state,setState] = useState<'idle'|'sending'|'accepted'|'unconfirmed'>('idle')
  const [reference,setReference] = useState('')
  const [step,setStep] = useState<ProcurementFormStep>('products')
  const [stage,setStage] = useState<1|2>(1)
  const submitLock = useRef(false)
  const submissionKey = useRef('')
  const entryProduct = useRef('')
  const lastSuggestedBuyerRole = useRef('')
  const [homeBuyerRole,setHomeBuyerRole] = useState<string|null>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const focusRecovery = useRef(false)
  useEffect(() => {
    if (!message || !focusRecovery.current) return
    focusRecovery.current = false
    errorRef.current?.focus({preventScroll:true})
    errorRef.current?.scrollIntoView({block:'start',behavior:'instant'})
  },[message,errors])
  const context = useInquiryContext()
  const analytics = createLeadEventContext(formId,formType)
  const progressive = intent === 'quote'
  // Sample and mockup ask for the most fields because the qualification gates live on them.
  // Showing all of them at once buries the two things a buyer expects to answer first. These
  // two intents open on the product block and reveal delivery and contact only on request.
  // The later fields stay in the DOM (hidden) so the rendered page still publishes the full
  // qualification set, and every one of them remains mandatory at submit time.
  const staged = intent === 'sample' || intent === 'mockup'
  const stepIndex = PROCUREMENT_FORM_STEPS.findIndex(item=>item.id===step)
  const appliedToken = useRef<object|null>(null)
  const analyticsDetails = (): FormEventDetails => ({
    origin_page:context.source,entry_product:entryProduct.current,
    ...(progressive ? {quote_plan:appliedToken.current} : {}),
  })
  const previousStep = useRef({step,stage})
  useEffect(() => {
    const moved = previousStep.current.step !== step || previousStep.current.stage !== stage
    previousStep.current = {step,stage}
    if (!moved || message) return
    const group = staged && stage === 2 ? 'delivery' : step
    const heading = document.getElementById(group + '-group')
    heading?.focus({preventScroll:true})
    heading?.scrollIntoView({block:'start',behavior:'instant'})
  },[step,stage,staged,message])

  useEffect(() => {
    if (!context.product || entryProduct.current) return
    entryProduct.current = context.product
    setFields(current => ({...current,products:current.products[0].product ? current.products : [{product:context.product,quantity:'',unit:'sets',...(intent==='sample' && context.style? {sampleStyle:context.style}:{})}]}))
  },[context.product,context.style,intent])

  useEffect(() => {
    const suggestedBuyerRole = homeBuyerRole ?? context.buyerRole ?? ''
    setFields(current => {
      if (current.buyerRole && current.buyerRole !== lastSuggestedBuyerRole.current) return current
      lastSuggestedBuyerRole.current = suggestedBuyerRole
      return current.buyerRole === suggestedBuyerRole ? current : {...current,buyerRole:suggestedBuyerRole}
    })
  },[context.buyerRole,homeBuyerRole])

  useEffect(() => {
    if (!progressive || !context.queryReady) return
    const view = () => {
      try {trackFormStepView(createLeadEventContext(formId,formType),step,{origin_page:context.source,entry_product:entryProduct.current,...(appliedToken.current ? {quote_plan:appliedToken.current} : {})})} catch {}
    }
    view()
    // A visitor can opt in while already viewing the form. Never queue older steps.
    window.addEventListener?.('poxiol:analytics-ready',view)
    return () => window.removeEventListener?.('poxiol:analytics-ready',view)
  },[progressive,step,formId,formType,context.queryReady,context.source])

  const plannerRow = useRef<AppliedBrief|null>(null)
  const [briefNotice,setBriefNotice] = useState<{text:string; pending?:QuoteBrief; action?:string}|null>(null)
  const briefRef = useRef<HTMLDivElement>(null)
  const onBrief = useRef<(brief:QuoteBrief,confirm?:boolean)=>void>(()=>{})
  const [sampleDraft,setSampleDraft]=useState<QuoteBrief|null>(null)
  const [planNoteHint,setPlanNoteHint]=useState('')
  const draftPanel=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    if(intent!=='sample'||!context.queryReady)return
    return listenForSampleReview(setSampleDraft)
  },[intent,context.queryReady])
  useEffect(()=>{
    if(sampleDraft){
      draftPanel.current?.focus({preventScroll:true})
      draftPanel.current?.scrollIntoView({block:'start',behavior:'instant'})
    }
  },[sampleDraft])

  useEffect(() => {
    onBrief.current = (brief,confirm=false) => {
      if (state !== 'idle' || submitLock.current) {
        setBriefNotice({text:'This request is locked. Check its status before starting another request.'})
        return
      }
      setStep('products')
      if(intent==='sample')setStage(1)
      const plan = planBrief(fields,brief,plannerRow.current,entryProduct.current)
      if (!plan) {
        setBriefNotice({text:'Your entries are unchanged. Make room for the plan by checking the six-product limit and the 4,000-character details limit, then try again.'})
        return
      }
      const roleConflict = brief.buyerRole && fields.buyerRole && fields.buyerRole !== brief.buyerRole
      if (!confirm && (plan.confirm || roleConflict)) {
        const roleChange = roleConflict ? ' Change the buyer type from “'+fields.buyerRole+'” to “'+brief.buyerRole+'”?' : ''
        const productChange = plan.confirm ? ' Add this plan as a separate product and keep your existing notes?' : ''
        setBriefNotice({pending:brief,text:'Your current entries are unchanged.'+roleChange+productChange,
          action:roleConflict ? (plan.confirm ? 'Change buyer and add separately' : 'Change buyer and use plan') : 'Add separately'})
        return
      }
      plannerRow.current = plan.applied
      if(intent==='sample')setSampleDraft(null)
      setPlanNoteHint('')
      appliedToken.current = intent==='quote'?{}:null
      setFields(current=>({...current,buyerRole:brief.buyerRole ?? current.buyerRole,products:plan.products,additionalDetails:plan.additionalDetails}))
      setMessage('')
      setErrors({})
      setBriefNotice({text:intent==='sample'?'One sample added. Review the sample and edit or clear the optional bulk estimate below.':'Plan added to product '+(plan.applied.index+1)+' and Additional Details. Review the quantities and notes before continuing.'})
      try {
        if(intent==='sample'){
          trackFormStart(createLeadEventContext(formId,formType),{origin_page:context.source,entry_product:entryProduct.current})
          trackSampleFormStart(createLeadEventContext(formId,formType),{origin_page:context.source,entry_product:entryProduct.current})
        }else if(appliedToken.current){
          recordAppliedPlan(brief,appliedToken.current)
          trackFormStart(createLeadEventContext(formId,formType),{origin_page:context.source,entry_product:entryProduct.current,quote_plan:appliedToken.current})
        }
      } catch {}
    }
  },[fields,state,context.source,formId,formType,intent])
  useEffect(() => {
    if (!progressive || !context.queryReady || !window.addEventListener) return
    const receive = (event:Event) => {
      const detail = (event as CustomEvent<unknown>).detail
      const brief = quoteBrief(detail)
      if (!brief) return
      event.preventDefault()
      try {transferPlannerTag(detail,brief)} catch {}
      onBrief.current(brief)
    }
    window.addEventListener('poxiol:brief',receive)
    document.documentElement.dataset.briefReady = 'true'
    window.dispatchEvent(new Event('poxiol:brief-ready'))
    return () => {
      window.removeEventListener('poxiol:brief',receive)
      delete document.documentElement.dataset.briefReady
    }
  },[progressive,context.queryReady])
  useEffect(() => {
    if (!briefNotice) return
    briefRef.current?.focus({preventScroll:true})
    briefRef.current?.scrollIntoView({block:'start',behavior:'instant'})
  },[briefNotice])

  function edit<K extends keyof ProcurementFields>(key: K, value: ProcurementFields[K]) {
    if (state === 'accepted' || state === 'sending') return
    // Confirmation is only valid for the entries the buyer just reviewed.
    if (briefNotice?.pending && (key === 'buyerRole' || key === 'products' || key === 'additionalDetails')) setBriefNotice(null)
    setFields(current => ({...current,[key]:value}))
    setErrors(current => {
      const next={...current}
      delete next[String(key)]
      if(intent==='sample' && key==='deliveryCountry') delete next.deliveryState
      if(key==='postalNotApplicable' && value===true) delete next.deliveryPostalCode
      if((key==='email'||key==='whatsapp') && key===contactMode && String(value).trim()) delete next.contact
      return next
    })
    try {trackFormStart(analytics,analyticsDetails());if(intent==='sample')trackSampleFormStart(analytics,analyticsDetails())} catch {}
  }
  function chooseContactMode(method:'email'|'whatsapp') {
    setContactMode(method)
    setErrors(current=>{
      if(!current.contact)return current
      const next={...current}
      delete next.contact
      return next
    })
  }
  function removeProduct(index:number) {
    if (state !== 'idle' || submitLock.current) return
    const applied=plannerRow.current
    if(applied && index===applied.index){
      const cleaned=removePlanNotes(fields.additionalDetails,applied.summary)
      if(!cleaned.review)edit('additionalDetails',cleaned.notes)
      setPlanNoteHint('')
      plannerRow.current=null
      appliedToken.current=null
      setBriefNotice(!cleaned.review?null:{text:'Product removed. Your edited notes are unchanged. Please check Additional Details for any references to the removed product.'})
    }else if(applied && index<applied.index){
      plannerRow.current={...applied,index:applied.index-1}
      if(!briefNotice?.pending)setBriefNotice(null)
    }
    edit('products',fields.products.filter((_,i)=>i!==index))
    // Keep remaining validation messages associated with the same product.
    setErrors(current=>{
      const next: Record<string,string> = {}
      for(const [key,error] of Object.entries(current)) {
        const row=/^(product|quantity|unit|bulk)-(\d+)$/.exec(key)
        if(!row || Number(row[2])<index) next[key]=error
        else if(Number(row[2])>index) next[row[1]+'-'+(Number(row[2])-1)]=error
      }
      return next
    })
  }
  function reviseSample(index:number,change:'bulk'|'sample'|'product'){
    const applied=plannerRow.current
    if(intent!=='sample'||!applied||applied.index!==index)return
    const next=revisedSampleNotes(fields.additionalDetails,applied,change)
    if(next.notes!==fields.additionalDetails)edit('additionalDetails',next.notes)
    plannerRow.current=next.summary?{...applied,summary:next.summary}:null
    setBriefNotice(null)
    setPlanNoteHint(next.review?'Check your edited notes for earlier quantities before sending.':
      change==='product'?'Product changed. Enter any new estimate and sample details for this product.':
      'The fields above replace the original counts. Review any changes to team splits or garment totals in your notes.')
  }
  function editEstimate(index:number,bulk?:BulkEstimate){
    reviseSample(index,'bulk')
    edit('products',fields.products.map((line,i)=>i===index?{...line,bulk}:line))
    setErrors(current=>{const next={...current};delete next[`bulk-${index}`];return next})
  }
  function editSampleReference(index:number,sampleStyle:string){
    edit('products',fields.products.map((line,i)=>i===index?{...line,sampleStyle}:line))
  }
  function editLine(index:number,key:'product'|'quantity'|'unit',value:string) {
    const current=fields.products[index]
    if(current[key]===value)return
    const change=intent==='sample'&&key==='product'?switchSampleProduct(current,value):null
    if(change?.confirm&&!window.confirm('Change this product and clear its previous bulk estimate and sample reference? Cancel to keep the current product and its details.'))return
    const applied=plannerRow.current
    if(intent==='quote'&&applied?.index===index){
      const cleaned=removePlanNotes(fields.additionalDetails,applied.summary)
      if(!cleaned.review)edit('additionalDetails',cleaned.notes)
      plannerRow.current=null
      appliedToken.current=null
      setBriefNotice(null)
      setPlanNoteHint(cleaned.review
        ?'Your edited notes are unchanged. Check Additional Details for earlier products or quantities before sending.'
        :'The previous plan summary was removed. Apply an updated plan or add any team and garment details below.')
    }
    reviseSample(index,key==='product'?'product':'sample')
    if(change?.confirm)setPlanNoteHint('Previous estimate and sample reference cleared. Enter any details for the new product and check Additional Details before sending.')
    edit('products',fields.products.map((line,i) => i===index ? change?.line??{...line,[key]:value} as ProductLine : line))
    setErrors(current => {const next={...current};delete next[`${key}-${index}`];if(change)delete next[`bulk-${index}`];return next})
  }
  function startAnother() {
    setSampleDraft(null)
    setPlanNoteHint('')
    plannerRow.current=null;appliedToken.current=null;setBriefNotice(null)
    setFields(blank);setContactMode('');setAddOtherContact(false);setFile(null);setErrors({});setMessage('');setReference('');setState('idle');setStep('products');setStage(1);submissionKey.current='';entryProduct.current='';submitLock.current=false
  }
  function validateAll() {
    const now=new Date()
    const today=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
    const nextErrors=validateProcurementFields(fields,today)
    if (intent === 'sample') Object.assign(nextErrors, validateSampleQualification(sampleQualificationFieldsFromProcurement(fields)))
    if (!contactMode) nextErrors.contact='Choose Email or WhatsApp as your preferred contact method.'
    else if (contactMode==='email' && !fields.email.trim()) nextErrors.contact='Enter the Email address you selected, or switch to WhatsApp.'
    else if (contactMode==='whatsapp' && !fields.whatsapp.trim()) nextErrors.contact='Enter the WhatsApp number you selected, or switch to Email.'
    if (file && (file.size>10*1024*1024 || !/\.(pdf|png|jpe?g|webp|ai|eps)$/i.test(file.name))) nextErrors.file='Choose a PDF, AI, EPS or image under 10 MB, or remove the file.'
    return nextErrors
  }
  function showValidationErrors(nextErrors:Record<string,string>) {
    setErrors(nextErrors);setMessage(validationNotice)
    try {trackFormValidationError(analytics,firstValidationSection(nextErrors),analyticsDetails())} catch {}
    focusRecovery.current=true
  }
  function continueStep() {
    const stepErrors=errorsForProcurementStep(validateAll(),step)
    if (Object.keys(stepErrors).length) {showValidationErrors(stepErrors);return}
    try {trackFormStepComplete(analytics,step,analyticsDetails())} catch {}
    setErrors({});setMessage('')
    setStep(PROCUREMENT_FORM_STEPS[Math.min(stepIndex+1,PROCUREMENT_FORM_STEPS.length-1)].id)
  }
  function backStep() {
    setErrors({});setMessage('')
    setStep(PROCUREMENT_FORM_STEPS[Math.max(stepIndex-1,0)].id)
  }
  function revealStage() {
    const stepErrors=errorsForProcurementStep(validateAll(),'products')
    if (Object.keys(stepErrors).length) {showValidationErrors(stepErrors);return}
    try {trackFormStepComplete(analytics,'products',analyticsDetails())} catch {}
    setErrors({});setMessage('');setStage(2)
  }
  function selectFile(nextFile:File|null) {
    if (state === 'accepted' || state === 'sending') return
    setFile(nextFile)
    const invalid=nextFile&&(nextFile.size>10*1024*1024||!/\.(pdf|png|jpe?g|webp|ai|eps)$/i.test(nextFile.name))
    setErrors(current=>{const next={...current};if(invalid)next.file='Choose a PDF, AI, EPS or image under 10 MB, or remove the file.';else delete next.file;return next})
    if (!progressive || !nextFile) return
    try {if(invalid)trackFormValidationError(analytics,'file',analyticsDetails());else trackFileSelect(analytics,analyticsDetails())} catch {}
  }
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitLock.current || state !== 'idle') return
    const gotcha=String(new FormData(event.currentTarget).get('_gotcha') || '')
    if (gotcha) {
      setErrors({})
      setMessage('Please use email or WhatsApp to contact us.')
      focusRecovery.current=true
      return
    }
    const nextErrors=validateAll()
    if (Object.keys(nextErrors).length) {
      const section=firstValidationSection(nextErrors)
      if (progressive) setStep(section==='file'?'products':section==='form'?'contact':section)
      if (staged && (section==='delivery'||section==='contact')) setStage(2)
      showValidationErrors(nextErrors)
      return
    }
    submitLock.current=true;setState('sending');setMessage('');setErrors({})
    try {
      if (!submissionKey.current) submissionKey.current=crypto.randomUUID()
      const endpoint=requireContactFormEndpoint(process.env.NEXT_PUBLIC_FORMSPREE_CONTACT_ENDPOINT)
      const body=createProcurementFormData(fields,{intent,formType,sourcePage:window.location.pathname,originPage:context.source,entryProduct:entryProduct.current,submissionKey:submissionKey.current,preferredContactMethod:contactMode || undefined,attachments:file?[file]:[],adsAttribution:context.adsAttribution})
      const confirmation=await sendProjectInquiry(endpoint,body)
      setReference(confirmation.reference || '')
      setState('accepted')
      try {const details=analyticsDetails();trackFormSubmit(analytics,submissionKey.current,details);trackLead(analytics,submissionKey.current,details);if(intent==='sample')trackSampleApplicationSubmitted(analytics,submissionKey.current,analyticsDetails());if(progressive&&file)trackFileUpload(analytics,submissionKey.current,details)} catch {}
    } catch(cause) {
      const uncertain=cause instanceof ProjectInquiryRequestError && cause.unconfirmed
      // A queued submit can still use the previous render's idle state. Keep
      // the ref locked on acceptance or uncertainty until a new project starts.
      if (!uncertain) submitLock.current=false
      setState(uncertain?'unconfirmed':'idle')
      setMessage(cause instanceof ProjectInquiryRequestError ? cause.message : 'We could not prepare your request. Your entries are still here. Please contact us by email or WhatsApp below.')
      focusRecovery.current=true
    }
  }

  const fieldError=(key:string)=>errors[key]?<p id={`error-${key}`} className={errorStyle}>{errors[key]}</p>:null
  const country=DELIVERY_COUNTRIES.find(item=>item.code===fields.deliveryCountry)?.name || fields.deliveryCountry
  const regionRequired=intent==='sample' && sampleRegionRequired(fields.deliveryCountry)
  const showEmail=contactMode==='email'||addOtherContact||Boolean(fields.email)
  const showWhatsapp=contactMode==='whatsapp'||addOtherContact||Boolean(fields.whatsapp)

  const configuredAction=process.env.NEXT_PUBLIC_FORMSPREE_CONTACT_ENDPOINT
  const fallbackAction=configuredAction && /^https?:\/\/[^/]+\.invalid(?:\/|$)/i.test(configuredAction) ? '#contact' : configuredAction
  return <form data-inquiry-form data-clarity-mask="true" method="post" action={fallbackAction} encType="multipart/form-data" onSubmit={submit} noValidate className="rounded-3xl bg-white p-5 text-left text-neutral-950 shadow-xl sm:p-8">
    <div className="hidden" aria-hidden="true">
      <label htmlFor="procurement-website">Leave this field empty</label>
      <input id="procurement-website" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
    </div>
    {formId === 'homepage_project_inquiry' && <Suspense fallback={null}><HomeBuyerHint onChange={setHomeBuyerRole} /></Suspense>}
    <header>
      {showTitle && <p className="text-xs font-black uppercase tracking-widest text-green-800">POXIOL Project Inquiry</p>}
      {showTitle ? <h2 className="mt-2 text-3xl font-black">{title}</h2> : null}
      <p className="mt-3 leading-7 text-neutral-700">{subtitle}</p>
      <p className="mt-3 text-sm text-neutral-600">Additional details and artwork are optional. We review product and delivery feasibility after receiving your request.</p>
    </header>
    {progressive?<div className="mt-6" aria-label="Quote request progress"><p className="text-sm font-bold text-neutral-700">Step {stepIndex + 1} of {PROCUREMENT_FORM_STEPS.length}</p><ol className="mt-3 grid grid-cols-3 gap-2">{PROCUREMENT_FORM_STEPS.map(item=><li key={item.id} aria-current={item.id===step?'step':undefined} className={`rounded-full px-3 py-2 text-center text-xs font-black ${item.id===step?'bg-neutral-950 text-white':'bg-neutral-100 text-neutral-600'}`}>{item.title}</li>)}</ol></div>:null}
      {intent==='sample'&&sampleDraft&&!briefNotice?.pending&&state==='idle'&&<div ref={draftPanel} id="sample-draft" tabIndex={-1} data-clarity-mask="true" className="mt-4 scroll-mt-28 rounded-2xl border border-neutral-300 bg-neutral-50 p-5 text-neutral-950">
        <h3 className="text-xl font-black">Review your sample request</h3>
        <p className="mt-1 font-bold">{sampleDraft.product} · 1 piece</p>
        <p className="my-4 whitespace-pre-line break-words text-sm leading-6">{sampleDraft.summary}</p>
        <p className="text-sm">This adds one piece to the form. Check your details before sending. All sample approvals and shipping checks still apply.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="min-h-11 rounded-full bg-neutral-950 px-5 text-sm font-bold text-white" onClick={()=>onBrief.current(sampleDraft)}>Use these sample details</button>
          <button type="button" className="min-h-11 px-3 text-sm font-bold underline" onClick={()=>{setSampleDraft(null);setBriefNotice(null)}}>Discard this draft</button>
        </div>
      </div>}
      {briefNotice && <div ref={briefRef} tabIndex={-1} className="mt-4 scroll-mt-28 rounded-2xl border border-lime-400 bg-lime-50 p-4 text-sm leading-6">
      <p role="status" className="font-semibold">{briefNotice.text}</p>
      {briefNotice.pending && <div className="mt-3 flex flex-wrap gap-2">
        <p className="w-full">{briefNotice.pending.quantity} {briefNotice.pending.unit} · {briefNotice.pending.product}</p>
        <button type="button" className="min-h-11 rounded-full bg-neutral-950 px-4 font-bold text-white" onClick={()=>{
          if (briefNotice.pending) onBrief.current(briefNotice.pending,true)
        }}>{briefNotice.action}</button>
        <button type="button" className="min-h-11 px-4 font-bold underline" onClick={()=>setBriefNotice(null)}>Keep current entries</button>
      </div>}
    </div>}
    {message && (message!==validationNotice || Object.keys(errors).length>0) ? <div ref={errorRef} role="alert" tabIndex={-1} className="scroll-mt-28 mt-5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800 focus:outline-2 focus:outline-red-700">
      <strong>{state==='unconfirmed'?'Receipt has not been confirmed':'Review your request'}</strong>
      <p>{message}</p>
      {state==='unconfirmed'?<>
        <p className="mt-2">Check receipt with our team before resending. Mention the approximate time you sent your request. Your entries stay on this page until you leave or refresh.</p>
        <div className="mt-2 flex flex-wrap gap-4">
          <a href={`mailto:${publicEmail}`} data-analytics-location="form_recovery" className="inline-flex min-h-11 items-center font-bold underline">Email POXIOL</a>
          <a href={whatsappHref} data-analytics-location="form_recovery" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold underline">Open WhatsApp</a>
        </div>
      </>:null}
    </div>:null}
    {Object.keys(errors).length ? <div role="alert" className="mt-3 text-sm text-red-700">Please correct: {Object.values(errors).join(' ')}</div>:null}
    <fieldset disabled={state==='sending'||state==='accepted'} className="mt-7 min-w-0 space-y-9">
      {(!progressive||step==='products')?<section aria-labelledby="products-group"><h3 id="products-group" tabIndex={-1} className="scroll-mt-28 mb-4 text-xl font-black">Your Products</h3>
        {progressive && context.source && <p className="mb-4 break-words rounded-xl bg-lime-50 p-3 text-sm leading-6 text-neutral-800">From <span className="break-all font-bold">{context.source}</span>. Change or clear the product below. Choose your delivery country in the next step.</p>}
        <label className={label} htmlFor="buyer-role">Buyer Type (Optional)</label><select id="buyer-role" name="buyerRole" value={fields.buyerRole} onChange={event=>edit('buyerRole',event.target.value)} className={input}><option value="">Select if helpful</option>{['Team / School / Club','Brand / Reseller','Other Business Buyer'].map(value=><option key={value}>{value}</option>)}</select>
        {fields.products.map((line,index)=><div key={index} className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          {intent==='sample'&&<h4 className="mb-3 font-black">Sample request {fields.products.length>1?index+1:''}</h4>}
          <div className="grid gap-4 sm:grid-cols-[1.4fr_.6fr_.6fr]">
          <div><label className={label} htmlFor={`product-${index}`}>Products Needed *</label><select id={`product-${index}`} name={`product-${index}`} value={PRODUCT_OPTIONS.includes(line.product as typeof PRODUCT_OPTIONS[number])?line.product:line.product?'custom':''} onChange={event=>editLine(index,'product',event.target.value==='custom'?line.product:event.target.value)} className={input}><option value="">Choose a product</option>{PRODUCT_OPTIONS.map(product=><option key={product}>{product}</option>)}{line.product&&!PRODUCT_OPTIONS.includes(line.product as typeof PRODUCT_OPTIONS[number])?<option value="custom">{line.product==='Baseball Softball Uniforms' ? 'Baseball & Softball Uniforms' : 'Product from the page'}</option>:null}</select>{line.product==='Other'||(line.product&&!PRODUCT_OPTIONS.includes(line.product as typeof PRODUCT_OPTIONS[number]))?<input aria-label="Current product name" value={line.product==='Other'?'':line.product} onChange={event=>editLine(index,'product',event.target.value)} className={`${input} mt-2`} maxLength={120} placeholder="Describe this product" />:null}{fieldError(`product-${index}`)}</div>
          <div><label className={label} htmlFor={`quantity-${index}`}>Quantity *</label><input id={`quantity-${index}`} name={`quantity-${index}`} type="number" min="1" max="1000000" step="1" inputMode="numeric" value={line.quantity} onChange={event=>editLine(index,'quantity',event.target.value)} className={input} aria-describedby={`help-quantity-${index} error-quantity-${index}`} /><p id={`help-quantity-${index}`} className="mt-1 text-xs text-neutral-600">{intent==='sample'?'Samples only.':'Enter the quantity you are considering.'}</p>{fieldError(`quantity-${index}`)}</div>
          <div><label className={label} htmlFor={`unit-${index}`}>Unit *</label><select id={`unit-${index}`} name={`unit-${index}`} value={line.unit} onChange={event=>editLine(index,'unit',event.target.value)} className={input}><option value="sets">Sets</option><option value="pieces">Pieces</option></select>{fieldError(`unit-${index}`)}</div>
        </div>
        {intent==='sample' && (typeof line.sampleStyle==='string' ?
          <div className="mt-4 rounded-lg border border-lime-600 bg-white p-3" data-clarity-mask="true">
            <label className={label} htmlFor={index===0?'inquiry-style':'inquiry-style-'+index}>Sample reference (optional)</label>
            <input className={input} id={index===0?'inquiry-style':'inquiry-style-'+index} value={line.sampleStyle} maxLength={120} autoComplete="off" onChange={event=>editSampleReference(index,event.target.value)} />
            <p className="mt-2 text-sm text-neutral-700">Enter a style or artwork code for this item. Edit or clear it before sending. Availability and specifications need confirmation.</p>
          </div>
          : line.product.trim() && line.product !== 'Other' ?
            <button type="button" className="mt-2 min-h-11 text-sm font-semibold underline underline-offset-4" onClick={()=>editSampleReference(index,'')}>Add a sample reference</button>
          : null)}
        {intent==='sample'&&<fieldset className="mt-5 min-w-0 border-t border-neutral-300">
          <legend className="pr-3 text-sm font-black">Estimated bulk order (optional)</legend>
          <p id={`help-bulk-${index}`} className="mt-1 text-sm leading-5 text-neutral-700">How many might you order after approving this sample? This estimate is for planning only. Leave it blank if undecided.</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div><label className={label} htmlFor={`bulk-quantity-${index}`}>Bulk quantity</label>
              <input id={`bulk-quantity-${index}`} type="text" inputMode="numeric" autoComplete="off"
                value={line.bulk?.quantity??''} placeholder="Undecided" className={input}
                aria-invalid={Boolean(errors[`bulk-${index}`])} aria-describedby={`help-bulk-${index} error-bulk-${index}`}
                onChange={event=>editEstimate(index,{quantity:event.target.value,unit:line.bulk?.unit??'sets'})}/></div>
            <div><label className={label} htmlFor={`bulk-unit-${index}`}>Bulk unit</label>
              <select id={`bulk-unit-${index}`} className={input} value={line.bulk?.unit??'sets'}
                onChange={event=>editEstimate(index,{quantity:line.bulk?.quantity??'',unit:event.target.value as BulkEstimate['unit']})}>
                <option value="sets">Sets</option><option value="pieces">Pieces</option>
              </select></div>
            <button type="button" className="col-span-2 min-h-11 text-sm font-semibold underline underline-offset-4 disabled:text-neutral-500 sm:col-span-1 sm:px-2"
              id={`clear-bulk-${index}`} disabled={!line.bulk} onClick={()=>editEstimate(index)}>Clear estimate</button>
          </div>
          {fieldError(`bulk-${index}`)}
        </fieldset>}
        {fields.products.length>1?<button type="button" onClick={()=>removeProduct(index)} className="mt-3 min-h-11 font-bold underline">Remove this product</button>:null}</div>)}
        <button type="button" disabled={fields.products.length>=6} onClick={()=>edit('products',[...fields.products,{product:'',quantity:'',unit:'sets'}])} className="mt-3 min-h-11 rounded-full border border-neutral-950 px-4 font-bold">Add another product</button>{fieldError('products')}
        {intent==='sample'?<div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4"><label className="flex min-h-11 items-start gap-3 text-sm font-semibold"><input name="business_use_confirmation" type="checkbox" checked={fields.businessUseConfirmation} onChange={event=>edit('businessUseConfirmation',event.target.checked)} className="mt-1" /> <span>I confirm this sample is for a team, school, club, league, sports brand, distributor, reseller or other business use—not a personal single-piece retail order.</span></label>{fieldError('businessUseConfirmation')}</div>:null}
        {planNoteHint&&<p role="status" className="mt-4 text-sm font-semibold text-green-800">{planNoteHint}</p>}
        <div className="mt-5"><label className={label} htmlFor="additional-details">Additional Details (Optional)</label><textarea id="additional-details" name="additional_details" rows={4} maxLength={4000} value={fields.additionalDetails} onChange={event=>edit('additionalDetails',event.target.value)} className={input} placeholder="Add colors, design ideas or questions you would like us to review." />{fieldError('additionalDetails')}</div>
        <div className="mt-5"><label className={label} htmlFor="project-file">Upload Your Logo / References (Optional)</label><input id="project-file" name="project_file" type="file" accept=".pdf,.ai,.eps,.png,.jpg,.jpeg,.webp" onChange={event=>selectFile(event.target.files?.[0]||null)} className="block min-h-11 w-full text-sm" /><p className="text-xs text-neutral-600">No design file yet? You can still send your request. Maximum 10 MB.</p>{file?<><p role="status" aria-live="polite" className="mt-2 break-all text-sm font-semibold text-neutral-800">Selected file: {file.name}</p><button type="button" onClick={()=>{selectFile(null);const control=document.getElementById('project-file') as HTMLInputElement|null;if(control)control.value=''}} className="min-h-11 text-sm font-bold underline">Remove file</button></>:null}{fieldError('file')}</div>
      </section>:null}
      {staged&&stage===1?<div className="mt-7 rounded-2xl border border-neutral-300 bg-neutral-50 p-5"><p className="text-lg font-black text-neutral-950">Next: delivery and contact details</p><p className="mt-2 text-sm leading-6 text-neutral-700">The next two sections confirm when you need the order, where it ships and how we reply. Both are required before the request can be sent, so nothing you enter here is lost.</p>{intent==='mockup'?<DeliveryQuestion context={context} products={fields.products} />:null}</div>:null}
      {intent==='sample' && stage===1 && <SampleRequirementsLink products={fields.products} />}
      {(!progressive||step==='delivery')?<section aria-labelledby="delivery-group" hidden={staged&&stage===1}><h3 id="delivery-group" tabIndex={-1} className="scroll-mt-28 mb-4 text-xl font-black focus:outline-none">Delivery Requirements</h3>{formId === 'homepage_project_inquiry'
          ? <DeliveryQuestion context={{product:'',sport:'',style:'',source:'/'}} />
          : progressive || (intent==='mockup'&&stage===2) ? <DeliveryQuestion context={context} products={fields.products} /> : null}<div className="grid gap-5 sm:grid-cols-2">
        <div><label className={label} htmlFor="delivery-date">Required Delivery Date *</label><input id="delivery-date" name="required_delivery_date" type="date" value={fields.requiredDeliveryDate} onChange={event=>edit('requiredDeliveryDate',event.target.value)} className={input} /><p className="mt-1 text-xs text-neutral-600">When do you need the order in hand? We’ll check production and shipping feasibility.</p>{fieldError('requiredDeliveryDate')}</div>
        <div><label className={label} htmlFor="delivery-country">Delivery Country / Region *</label><select id="delivery-country" name="delivery_country_code" value={fields.deliveryCountry} onChange={event=>edit('deliveryCountry',event.target.value)} className={input}><option value="">Choose a country or region</option>{DELIVERY_COUNTRIES.map(item=><option key={item.code} value={item.code}>{item.name}</option>)}</select>{fieldError('deliveryCountry')}</div>
        {intent==='sample'?<>
          <div>
            <label className={label} htmlFor="delivery-state">Delivery State / Province / Region {regionRequired?'*':'(Optional)'}</label>
            <input id="delivery-state" name="delivery_state" maxLength={120} autoComplete="address-level1" required={regionRequired} aria-describedby="delivery-state-help error-deliveryState" value={fields.deliveryState} onChange={event=>edit('deliveryState',event.target.value)} className={input} />
            <p id="delivery-state-help" aria-live="polite" className="mt-1 text-xs text-neutral-600">{!country?'Choose a destination to check whether a state or province is needed.':regionRequired?'Required for delivery to '+country+'.':'Include it if your address uses one.'}</p>
            {fieldError('deliveryState')}
          </div>
          <div><label className={label} htmlFor="delivery-city">Delivery City *</label><input id="delivery-city" name="delivery_city" maxLength={120} autoComplete="address-level2" value={fields.deliveryCity} onChange={event=>edit('deliveryCity',event.target.value)} className={input} />{fieldError('deliveryCity')}</div>
        </>:null}
        <div className="sm:col-span-2"><label className={label} htmlFor="delivery-postal">Delivery Postal Code *</label><input id="delivery-postal" name="delivery_postal_code" value={fields.deliveryPostalCode} onChange={event=>edit('deliveryPostalCode',event.target.value)} disabled={fields.postalNotApplicable} maxLength={20} autoComplete="postal-code" className={input} /><p className="mt-1 text-xs text-neutral-600">This helps us review shipping options and delivery feasibility.</p><label className="mt-3 flex min-h-11 items-center gap-2 text-sm font-bold"><input type="checkbox" checked={fields.postalNotApplicable} onChange={event=>edit('postalNotApplicable',event.target.checked)} /> My delivery area does not use postal codes</label>{fieldError('deliveryPostalCode')}</div>
        {intent==='sample'?<div className="sm:col-span-2 rounded-xl border border-neutral-200 bg-neutral-50 p-4"><label className="flex min-h-11 items-start gap-3 text-sm font-semibold"><input name="international_shipping_consent" type="checkbox" checked={fields.internationalShippingConsent} onChange={event=>edit('internationalShippingConsent',event.target.checked)} className="mt-1" /> <span>I understand that international shipping charges apply to the applicant if the sample application is approved.</span></label>{fieldError('internationalShippingConsent')}</div>:null}
      </div></section>:null}
      {(!progressive||step==='contact')?<section aria-labelledby="contact-group" hidden={staged&&stage===1}><h3 id="contact-group" tabIndex={-1} className="scroll-mt-28 mb-4 text-xl font-black">Contact Details</h3><div className="grid gap-5 sm:grid-cols-2">
        <div><label className={label} htmlFor="full-name">Your Name *</label><input id="full-name" name="fullName" autoComplete="name" maxLength={120} value={fields.fullName} onChange={event=>edit('fullName',event.target.value)} className={input} />{fieldError('fullName')}</div>
        <div><label className={label} htmlFor="company">Company / Team Name {intent==='sample'?'*':'(Optional)'}</label><input id="company" name="company" autoComplete="organization" maxLength={120} value={fields.company} onChange={event=>edit('company',event.target.value)} className={input} />{fieldError('company')}</div>
        {intent==='sample'?<><div><label className={label} htmlFor="organization-type">Organization Type *</label><select id="organization-type" name="organization_type" value={fields.organizationType} onChange={event=>edit('organizationType',event.target.value as ProcurementFields['organizationType'])} className={input}><option value="">Choose an organization type</option>{SAMPLE_ORGANIZATION_TYPES.map(value=><option key={value}>{value}</option>)}</select>{fieldError('organizationType')}</div>
          <div>
            <label className={label} htmlFor="organization-url">Organization Website or Public Profile *</label>
            <input id="organization-url" name="organization_url" type="url" inputMode="url" maxLength={500} placeholder="club.example" aria-describedby="organization-url-help error-organizationUrl" value={fields.organizationUrl} onChange={event=>edit('organizationUrl',event.target.value)} onBlur={event=>{
              const address=normalizeSampleOrganizationUrl(event.currentTarget.value)
              if(address && address!==fields.organizationUrl) edit('organizationUrl',address)
            }} className={input} />
            <p id="organization-url-help" className="mt-1 text-xs text-neutral-600">A public team or business profile works too. We add https:// if you omit it.</p>
            {fieldError('organizationUrl')}
          </div>
          {stage===2 && <SampleRequirementsLink products={fields.products} />}
        </>:null}
      </div><fieldset className="mt-5"><legend className={label}>How should we contact you? *</legend><div className="flex flex-wrap gap-5"><label className="flex min-h-11 items-center gap-2"><input type="radio" name="preferred_contact_method" value="email" checked={contactMode==='email'} onChange={()=>chooseContactMode('email')} /> Email</label><label className="flex min-h-11 items-center gap-2"><input type="radio" name="preferred_contact_method" value="whatsapp" checked={contactMode==='whatsapp'} onChange={()=>chooseContactMode('whatsapp')} /> WhatsApp</label></div></fieldset>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <div hidden={!showEmail}><label className={label} htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" value={fields.email} onChange={event=>edit('email',event.target.value)} className={input} />{fieldError('email')}</div>
        <div hidden={!showWhatsapp}><label className={label} htmlFor="whatsapp">WhatsApp</label><input id="whatsapp" name="whatsapp" type="tel" autoComplete="tel" placeholder="+44 7700 900000" value={fields.whatsapp} onChange={event=>edit('whatsapp',event.target.value)} className={input} />{fieldError('whatsapp')}</div>
      </div>{contactMode?<label className="mt-3 flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={addOtherContact} onChange={event=>setAddOtherContact(event.target.checked)} /> Add another contact method (optional)</label>:null}<p className="mt-2 text-sm text-neutral-600">Provide at least one contact method. You may provide both.</p>{fieldError('contact')}</section>:null}
    </fieldset>
    {state==='accepted'?<div role="status" className="mt-7 rounded-xl border border-lime-400 bg-lime-50 p-5"><h3 className="text-xl font-black">Your request has been received.</h3>{reference?<p>Reference: {reference}</p>:null}<p>We’ll review your requirements and contact you using the details you provided.</p><p className="font-semibold">{fields.products.map(line=>`${line.product}: ${line.quantity} ${line.unit}`).join('; ')} · {fields.requiredDeliveryDate} · {country} · {fields.postalNotApplicable?'Postal code not applicable':fields.deliveryPostalCode}</p><p>We’ll check the product, design and delivery feasibility before preparing a quote. {intent==='sample'?'Sample eligibility, free scope and shipping are confirmed before dispatch.':''}</p><button type="button" onClick={startAnother} className="mt-3 min-h-11 font-bold underline">Start another project</button></div>:null}
    {state==='sending'?<p role="status" className="mt-5 text-sm">Submitting your request. Please keep this page open.</p>:null}
    {intent==='sample'?<p className="mt-6 text-sm font-semibold text-neutral-800">Applications are subject to review. If approved for one free sample, you pay international shipping.</p>:null}
    {/* Keep separate DOM nodes so the click that advances to Contact cannot also submit. */}
    {progressive?<div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">{step!=='products'?<button type="button" disabled={state!=='idle'} onClick={backStep} className="min-h-12 rounded-full border border-neutral-950 px-6 font-black disabled:opacity-60">Back</button>:<span />}{step!=='contact'?<button type="button" key="continue-quote" disabled={state!=='idle'} onClick={continueStep} className="min-h-12 rounded-full bg-lime-400 px-6 font-black text-neutral-950 disabled:opacity-60">Continue</button>:<button type="submit" key="submit-quote" disabled={state!=='idle'} className="min-h-14 rounded-full bg-lime-400 px-6 font-black text-neutral-950 disabled:opacity-60">{state==='sending'?'Submitting…':state==='accepted'?'Received':state==='unconfirmed'?'Check receipt before resending':ctaText}</button>}</div>:staged?<div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between"><button type="button" hidden={stage===1} disabled={state!=='idle'} onClick={()=>{setErrors({});setMessage('');setStage(1)}} className="min-h-12 rounded-full border border-neutral-950 px-6 font-black disabled:opacity-60">Back</button><button type="button" hidden={stage===2} disabled={state!=='idle'} onClick={revealStage} className="min-h-12 rounded-full bg-lime-400 px-6 font-black text-neutral-950 disabled:opacity-60">Continue</button><button type="submit" hidden={stage===1} disabled={state!=='idle'} className="min-h-14 rounded-full bg-lime-400 px-6 font-black text-neutral-950 disabled:opacity-60">{state==='sending'?'Submitting…':state==='accepted'?'Received':state==='unconfirmed'?'Check receipt before resending':ctaText}</button></div>:<button type="submit" disabled={state!=='idle'} className="mt-7 min-h-14 w-full rounded-full bg-lime-400 px-5 font-black text-neutral-950 disabled:opacity-60">{state==='sending'?'Submitting…':state==='accepted'?'Received':state==='unconfirmed'?'Check receipt before resending':ctaText}</button>}
    <p className="mt-4 text-xs text-neutral-700"><PrivacyStatusLink approved={privacyPolicyApproved} /></p>
    <div data-inquiry-preferences />
    <p className="mt-4 text-sm text-neutral-700">Need help? <a className="font-bold underline" href={`mailto:${publicEmail}`}>Email POXIOL</a> or <a className="font-bold underline" href={whatsappHref} target="_blank" rel="noopener noreferrer">open WhatsApp</a>. These links do not send a message automatically.</p>
  </form>
}
