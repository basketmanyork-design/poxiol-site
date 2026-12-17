import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import test from 'node:test'
import vm from 'node:vm'
import ts from 'typescript'
import * as analyticsCore from '../lib/analytics/core.ts'
import {sourcingEntries} from '../lib/inquiry-entries.ts'
import {
  buildAttributionFromUrl,
  createLeadEventContext,
  normalizeCtaLocation,
  normalizeAnalyticsEntryProduct,
  normalizeFormOriginPage,
  sanitizeEventParams,
  shouldEnableAnalytics,
} from '../lib/analytics/core.ts'

const require = createRequire(import.meta.url)
const compiledClient = ts.transpileModule(readFileSync('lib/analytics/client.ts', 'utf8'), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022},
}).outputText

function loadAnalyticsClient(window: Record<string, unknown>) {
  const exports: Record<string, (...args: never[]) => unknown> = {}
  vm.runInNewContext(compiledClient, {
    exports,
    window,
    URL,
    require(name: string) {
      if (name === './core') return analyticsCore
      return require(name)
    },
  })
  return exports
}

const expectedLeadForms = [
  ['free_mockup_form', 'free_mockup'],
  ['factory_quote_form', 'factory_quote'],
  ['production_sample_form', 'production_sample'],
  ['general_inquiry_form', 'general_inquiry'],
  ['homepage_project_inquiry', 'free_mockup'],
] as const

test('stable form ids produce fixed lead types while retaining legacy form type', () => {
  for (const [formId, leadType] of expectedLeadForms) {
    assert.deepEqual(createLeadEventContext(formId, 'Legacy display label'), {
      lead_type: leadType,
      form_id: formId,
      form_type: 'Legacy display label',
    })
  }
})

test('analytics sanitizer permits governance keys and still removes private fields', () => {
  assert.deepEqual(sanitizeEventParams({
    lead_type: 'factory_quote',
    form_id: 'factory_quote_form',
    form_type: 'Get Quote Conversion',
    file_name: 'private-logo.ai',
    email: 'buyer@example.com',
    phone: '+1 555 123 4567',
  }), {
    lead_type: 'factory_quote',
    form_id: 'factory_quote_form',
    form_type: 'Get Quote Conversion',
  })
})

test('quote funnel includes the reviewed buying paths and excludes unrelated paths and free text', () => {
  assert.equal(normalizeFormOriginPage('/'), '/')
  assert.equal(normalizeFormOriginPage('/products/basketball-uniforms/'), '/products/basketball-uniforms/')
  assert.equal(normalizeFormOriginPage('/customization/private-label/'), '/customization/private-label/')
  for (const path of ['/products/soccer-jerseys/', '/private-label-teamwear/', '/oem-odm/', '/guides/custom-basketball-uniform-cost-factors/']) {
    assert.equal(normalizeFormOriginPage(path), path)
    assert.equal(normalizeFormOriginPage(path + '?q=private'), undefined)
  }
  assert.equal(normalizeFormOriginPage('/products/unknown/'), undefined)
  assert.equal(normalizeFormOriginPage('buyer@example.com'), undefined)
  assert.equal(normalizeAnalyticsEntryProduct('Basketball Uniforms'), 'Basketball Uniforms')
  assert.equal(normalizeAnalyticsEntryProduct('Private Label Teamwear'), 'Private Label Teamwear')
  assert.equal(normalizeAnalyticsEntryProduct('Soccer Uniforms'), 'Soccer Uniforms')
  assert.equal(normalizeAnalyticsEntryProduct('OEM / ODM Teamwear'), 'OEM / ODM Teamwear')
  assert.equal(normalizeAnalyticsEntryProduct('Soccer Uniforms plus free text'), undefined)
  assert.equal(normalizeAnalyticsEntryProduct('buyer@example.com'), undefined)
})

test('editorial form origins keep the article path without guessing a product',()=>{
  for(const origin_page of [
    '/what-the-a-and-c-mean-on-a-jersey/', '/basketball-positions-explained/',
    '/volleyball-positions-explained/', '/football-positions-explained/',
  ]){
    assert.deepEqual(sanitizeEventParams({origin_page,entry_product:''}),{origin_page})
    assert.deepEqual(sanitizeEventParams({origin_page:origin_page+'extra/'}),{})
  }
})

test('training and manufacturer pages are allowed only as exact public origins', () => {
  for (const origin_page of ['/products/training-wear/', '/oem-soccer-apparel-manufacturer/', '/oem-basketball-apparel-manufacturer/', '/custom-soccer-uniforms-for-academies/']) {
    assert.equal(normalizeFormOriginPage(origin_page),origin_page)
    assert.equal(normalizeFormOriginPage(origin_page+'?private=value'),undefined)
    assert.equal(normalizeFormOriginPage(origin_page+'other/'),undefined)
  }
  assert.equal(normalizeAnalyticsEntryProduct('Training Sets'),'Training Sets')
  assert.equal(normalizeAnalyticsEntryProduct('Training Sets private'),undefined)
})

test('public sourcing origins and products survive consented form events without sending buyer fields', () => {
  assert.equal(sourcingEntries.length,10)
  for (const {source, product, intent} of sourcingEntries) {
    const details = {origin_page: source, entry_product: product}
    assert.deepEqual(sanitizeEventParams(details),details)
    assert.deepEqual(sanitizeEventParams({origin_page: source+'?private=value', entry_product: product+' extra'}),{})
    assert.equal(normalizeFormOriginPage(source+'custom/'), undefined)
    const calls: unknown[][] = []
    const browser = {
      __poxiolAnalyticsEnabled:false,
      gtag:(...args:unknown[])=>calls.push(args),
      location:{pathname:intent==='quote' ? '/get-quote/' : '/contact/', origin:'https://www.poxiol.com'},
    }
    const client = loadAnalyticsClient(browser)
    const context = createLeadEventContext(intent==='quote' ? 'factory_quote_form' : 'general_inquiry_form','Inquiry')
    const withPrivateFields = {...details, email:'private@example.invalid', file_name:'private.png', quantity:734}
    client.trackFormStart(context,withPrivateFields)
    assert.equal(calls.length,0)
    browser.__poxiolAnalyticsEnabled=true
    client.trackFormStart(context,withPrivateFields)
    for (let i=0;i<2;i++) {
      client.trackFormSubmit(context,'private-key',withPrivateFields)
      client.trackLead(context,'private-key',withPrivateFields)
    }
    assert.deepEqual(calls.map(call=>call[1]),['form_start','form_submit','generate_lead'])
    for (const [, ,params] of calls) {
      assert.deepEqual(JSON.parse(JSON.stringify(params)), {...context,...details,page_path:browser.location.pathname})
    }
    browser.__poxiolAnalyticsEnabled=false
    client.trackFormValidationError(context,'form',withPrivateFields)
    assert.equal(calls.length,3)
  }
})

test('edits before consent do not consume or replay the first consented form start', () => {
  const calls: unknown[][] = []
  const browser = {__poxiolAnalyticsEnabled:false,gtag:(...args:unknown[])=>calls.push(args),location:{pathname:'/sample-order/'}}
  const client = loadAnalyticsClient(browser)
  const context = createLeadEventContext('production_sample_form','Sample Application')
  const edit = () => { client.trackFormStart(context); client.trackSampleFormStart(context) }
  edit()
  browser.__poxiolAnalyticsEnabled=true
  assert.equal(calls.length,0)
  edit()
  edit()
  assert.deepEqual(calls.map(call=>call[1]),['form_start','sample_form_start'])
})

test('native quote navigation retains the external landing page and campaign without internal query data', () => {
  const values = new Map<string, string>()
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  }
  const location = {href: 'https://www.poxiol.com/products/soccer-jerseys/?utm_source=google&utm_medium=cpc&term=private'}
  const client = loadAnalyticsClient({location, localStorage: storage, sessionStorage: storage, document: {referrer: 'https://google.com/search?q=private'}})
  client.captureAttribution()
  location.href = 'https://www.poxiol.com/get-quote/?source=/products/soccer-jerseys/'
  const handoff = loadAnalyticsClient({location, localStorage: storage, sessionStorage: storage, document: {referrer: 'https://www.poxiol.com/products/soccer-jerseys/'}})
  handoff.captureAttribution()
  assert.deepEqual(JSON.parse(values.get('poxiol.analytics.session-touch') || '{}'), {
    landing_page: '/products/soccer-jerseys/', utm_source: 'google', utm_medium: 'cpc',
  })
})

test('step events are governed, privacy-safe, and step views dedupe by lifecycle', () => {
  const calls: unknown[][] = []
  const storage = {getItem: () => null, setItem() {}, removeItem() {}}
  const client = loadAnalyticsClient({
    __poxiolAnalyticsEnabled: true,
    gtag: (...args: unknown[]) => calls.push(args),
    location: {pathname: '/get-quote/', origin: 'https://www.poxiol.com'},
    localStorage: storage,
    sessionStorage: storage,
  })
  const context = createLeadEventContext('factory_quote_form', 'Get Quote Conversion')
  const details = {
    origin_page: '/products/basketball-uniforms/',
    entry_product: 'Basketball Uniforms',
    email: 'buyer@example.com',
    message: 'private brief',
  }

  client.trackFormStepView(context, 'products', details)
  client.trackFormStepView(context, 'products', details)
  client.trackFormStepComplete(context, 'products', details)
  client.trackFormStepComplete(context, 'products', details)
  client.trackFormValidationError(context, 'file', details)

  assert.deepEqual(calls.map(call => call[1]), [
    'form_step_view',
    'form_step_complete',
    'form_step_complete',
    'form_validation_error',
  ])
  assert.deepEqual(calls[0]?.[2], {
    lead_type: 'factory_quote',
    form_id: 'factory_quote_form',
    form_type: 'Get Quote Conversion',
    page_path: '/get-quote/',
    origin_page: '/products/basketball-uniforms/',
    entry_product: 'Basketball Uniforms',
    form_step: 'products',
  })
  assert.equal(JSON.stringify(calls).includes('buyer@example.com'), false)
  assert.equal(JSON.stringify(calls).includes('private brief'), false)
})

test('step events are no-ops without consent or gtag', () => {
  const context = createLeadEventContext('factory_quote_form', 'Get Quote Conversion')
  for (const window of [
    {__poxiolAnalyticsEnabled: false, location: {pathname: '/get-quote/'}, localStorage: undefined, sessionStorage: undefined},
    {__poxiolAnalyticsEnabled: true, location: {pathname: '/get-quote/'}, localStorage: undefined, sessionStorage: undefined},
  ]) {
    const client = loadAnalyticsClient(window)
    assert.doesNotThrow(() => client.trackFormStepView(context, 'products', {origin_page: '/'}))
  }
})

test('a skipped step while analytics is unavailable cannot consume the later consented view', () => {
  const calls: unknown[][] = []
  const browser = {__poxiolAnalyticsEnabled: false, gtag: (...args: unknown[]) => calls.push(args), location: {pathname: '/get-quote/'}}
  const client = loadAnalyticsClient(browser)
  const context = createLeadEventContext('factory_quote_form', 'Get Quote Conversion')
  client.trackFormStepView(context,'products')
  assert.equal(calls.length,0)
  browser.__poxiolAnalyticsEnabled = true
  client.trackFormStepView(context,'products',{entry_product:'Soccer Uniforms'})
  client.trackFormStepView(context,'products',{entry_product:'Soccer Uniforms'})
  assert.equal(calls.length,1)
  assert.equal((calls[0][2] as Record<string,string>).entry_product,'Soccer Uniforms')
})

test('landing attribution keeps pathname and approved UTM keys only', () => {
  assert.deepEqual(
    buildAttributionFromUrl('https://www.poxiol.com/get-quote/?utm_source=linkedin&utm_medium=paid&utm_campaign=fall&utm_content=hero&email=buyer%40example.com&token=secret&gclid=private'),
    {
      utm_source: 'linkedin',
      utm_medium: 'paid',
      utm_campaign: 'fall',
      utm_content: 'hero',
      landing_page: '/get-quote/',
    },
  )
})

test('CTA location accepts governed locations and never treats a pathname as a location', () => {
  for (const location of ['header', 'hero', 'product_section', 'factory_section', 'case_study', 'form_recovery', 'sticky_mobile', 'footer']) {
    assert.equal(normalizeCtaLocation(location), location)
  }
  assert.equal(normalizeCtaLocation('/products/basketball-uniforms/'), undefined)
  assert.equal(normalizeCtaLocation(''), undefined)
})

test('one accepted callback emits each conversion event exactly once with stable keys', () => {
  const calls: unknown[][] = []
  const storage = {getItem: () => null, setItem() {}, removeItem() {}}
  const client = loadAnalyticsClient({
    __poxiolAnalyticsEnabled: true,
    gtag: (...args: unknown[]) => calls.push(args),
    location: {pathname: '/get-quote/', origin: 'https://www.poxiol.com'},
    localStorage: storage,
    sessionStorage: storage,
  })
  const context = createLeadEventContext('factory_quote_form', 'Get Quote Conversion')
  const submissionId = 'governance-test-submission'

  const details = {origin_page: '/products/basketball-uniforms/', entry_product: 'Basketball Uniforms'}
  client.trackFormSubmit(context, submissionId, details)
  client.trackLead(context, submissionId, details)
  client.trackFileUpload(context, submissionId, details)
  client.trackFormSubmit(context, submissionId)
  client.trackLead(context, submissionId)
  client.trackFileUpload(context, submissionId)

  assert.deepEqual(calls.map(call => call[1]), ['form_submit', 'generate_lead', 'file_upload'])
  for (const call of calls) {
    assert.deepEqual(call[2], {
      lead_type: 'factory_quote',
      form_id: 'factory_quote_form',
      form_type: 'Get Quote Conversion',
      page_path: '/get-quote/',
      origin_page: '/products/basketball-uniforms/',
      entry_product: 'Basketball Uniforms',
    })
  }
  assert.equal(JSON.stringify(calls).includes(submissionId), false)
})

test('sample funnel emits each public event once and remains a no-op without consent', () => {
  const calls: unknown[][] = []
  const storage = {getItem: () => null, setItem() {}, removeItem() {}}
  const browser = {
    __poxiolAnalyticsEnabled: true,
    gtag: (...args: unknown[]) => calls.push(args),
    location: {pathname: '/sample-order/', origin: 'https://www.poxiol.com'},
    localStorage: storage,
    sessionStorage: storage,
  }
  const client = loadAnalyticsClient(browser)
  const context = createLeadEventContext('production_sample_form', 'Sample Application')
  client.trackSampleFormStart(context)
  client.trackSampleFormStart(context)
  client.trackSampleApplicationSubmitted(context, 'sample-submission-1')
  client.trackSampleApplicationSubmitted(context, 'sample-submission-1')
  assert.deepEqual(calls.map(call => call[1]), ['sample_form_start', 'sample_application_submitted'])

  browser.__poxiolAnalyticsEnabled = false
  client.trackSampleFormStart({...context, form_id: 'homepage_project_inquiry'})
  client.trackSampleApplicationSubmitted(context, 'sample-submission-rejected-consent')
  assert.equal(calls.length, 2)
  assert.equal(JSON.stringify(calls).includes('sample-submission'), false)
})

test('file selection is distinct from successful attachment upload', () => {
  const calls: unknown[][] = []
  const storage = {getItem: () => null, setItem() {}, removeItem() {}}
  const client = loadAnalyticsClient({
    __poxiolAnalyticsEnabled: true,
    gtag: (...args: unknown[]) => calls.push(args),
    location: {pathname: '/free-mockup/', origin: 'https://www.poxiol.com'},
    localStorage: storage,
    sessionStorage: storage,
  })
  client.trackFileSelect(createLeadEventContext('free_mockup_form', 'Free Mockup Conversion'))
  assert.deepEqual(calls.map(call => call[1]), ['file_select'])
})

test('legacy stored landing pages are reduced to pathname before any event is sent', () => {
  const calls: unknown[][] = []
  const storage = {
    getItem: () => JSON.stringify({landing_page: '/free-mockup/?email=buyer%40example.com&token=secret', utm_source: 'linkedin'}),
    setItem() {},
    removeItem() {},
  }
  const client = loadAnalyticsClient({
    __poxiolAnalyticsEnabled: true,
    gtag: (...args: unknown[]) => calls.push(args),
    location: {pathname: '/free-mockup/', origin: 'https://www.poxiol.com'},
    localStorage: storage,
    sessionStorage: storage,
  })
  client.trackLead(createLeadEventContext('free_mockup_form', 'Free Mockup Conversion'), 'legacy-attribution')
  assert.deepEqual(calls[0]?.[2], {
    landing_page: '/free-mockup/',
    utm_source: 'linkedin',
    lead_type: 'free_mockup',
    form_id: 'free_mockup_form',
    form_type: 'Free Mockup Conversion',
    page_path: '/free-mockup/',
  })
})

test('capturing attribution rewrites legacy first-touch storage without arbitrary query data', () => {
  const values = new Map<string, string>([[
    'poxiol.analytics.first-touch',
    JSON.stringify({landing_page: '/get-quote/?email=buyer%40example.com&token=secret', utm_source: 'linkedin'}),
  ]])
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  }
  const client = loadAnalyticsClient({
    location: {href: 'https://www.poxiol.com/get-quote/?utm_source=linkedin&token=new-secret'},
    localStorage: storage,
    sessionStorage: storage,
  })
  client.captureAttribution()
  assert.deepEqual(JSON.parse(values.get('poxiol.analytics.first-touch') || '{}'), {
    utm_source: 'linkedin',
    landing_page: '/get-quote/',
  })
})

test('development and preview contexts cannot load the production measurement id', () => {
  const productionId = 'G-W5YLNQ39X1'
  const base = {
    analyticsEnabled: true,
    ga4Enabled: true,
    measurementId: productionId,
    nodeEnv: 'production',
    contentSource: 'sanity',
    cloudflarePages: '1',
    cloudflareBranch: 'main',
  }
  assert.equal(shouldEnableAnalytics({...base, nodeEnv: 'development'}), false)
  assert.equal(shouldEnableAnalytics({...base, contentSource: 'sanity-preview'}), false)
  assert.equal(shouldEnableAnalytics({...base, cloudflareBranch: 'preview-branch'}), false)
})
