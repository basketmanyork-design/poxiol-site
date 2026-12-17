import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {test} from 'node:test'

const file = resolve('lib/inquiry-context.ts')
const subject = existsSync(file) ? await import(pathToFileURL(file).href) : {}
function call(name, ...args) {
  assert.equal(typeof subject[name], 'function', `Missing inquiry context behavior: ${name}`)
  return subject[name](...args)
}
const basketball = {product: 'Basketball Uniforms', sport: 'Basketball', style: '', source: '/products/basketball-uniforms/'}

for (const [source, product, sport, intent] of [
  ['/oem-baseball-apparel-manufacturer/', 'Baseball Uniforms', 'Baseball & Softball', 'quote'],
  ['/oem-volleyball-apparel-manufacturer/', 'Volleyball Uniforms', 'Volleyball', 'quote'],
  ['/soccer-teamwear-supplier-usa/', 'Soccer Uniforms', 'Soccer', 'quote'],
  ['/soccer-teamwear-supplier-uk/', 'Soccer Uniforms', 'Soccer', 'quote'],
  ['/soccer-jersey-supplier-australia/', 'Soccer Uniforms', 'Soccer', 'quote'],
  ['/projects/distributor-bulk-teamwear-program/', 'Teamwear Package', '', 'quote'],
  ['/customization/logo-name-number/', 'Name and Number Printing', '', 'contact'],
  ['/certificates-testing/', 'Teamwear testing documents', '', 'contact'],
  ['/resources/custom-soccer-kits-wholesale-guide/', 'Soccer Uniforms', 'Soccer', 'quote'],
  ['/guides/custom-basketball-uniform-cost-factors/', 'Basketball Uniforms', 'Basketball', 'quote'],
]) {
  test(source + ' has one public reference for inquiry links and WhatsApp', () => {
    const query = '?product=Private+note&product=Training+Sets&style=home-kit&sport=Golf&source=/&review=scope&email=private'
    const context = call('contextFromPage', source, query)
    assert.deepEqual(context, {source, product, sport, style:''})
    assert.deepEqual(call('contextFromPage',source.slice(0,-1)),context)
    assert.equal(call('contextFromPage',source+'private/').source,'')
    const route = intent === 'contact' ? '/contact/' : '/get-quote/'
    const form = new URL(call('contextualInquiryHref', route, context), 'https://www.poxiol.com')
    assert.equal(form.hash, intent === 'contact' ? '#contact-form' : '#quote-form')
    assert.deepEqual(Object.fromEntries(form.searchParams),{source,product,...(sport ? {sport} : {})})
    assert.deepEqual(call('contextFromPage',form.pathname,form.search),context)
    if (intent==='contact') {
      for(const other of ['/get-quote/','/sample-order/']) {
        const link = new URL(call('contextualInquiryHref', other, context), form)
        assert.equal(link.searchParams.has('product'),false,'A service question cannot be the garment for a quote or sample')
        assert.equal(link.searchParams.get('source'),source)
      }
    }
    const wa = new URL(call('contextualWhatsAppHref','https://wa.me/8613055646888?text=Hello',{
      ...context, adsAttribution:{gclid:'private',utm_source:'private'}, quantity:'199', note:'private'
    }))
    assert.deepEqual([...wa.searchParams.keys()],['text'])
    const message = wa.searchParams.get('text')
    assert.ok(message.includes(product) && message.includes('https://www.poxiol.com'+source))
    assert.ok(message.includes(intent === 'contact' ? 'a question' : 'a quote'))
    if(sport) assert.ok(message.includes(sport))
    assert.doesNotMatch(message,/private|199|gclid|utm_|home-kit|review/i)
  })
}

test('editorial questions carry only the reviewed article reference to contact',()=>{
  for(const source of [
    '/what-the-a-and-c-mean-on-a-jersey/','/basketball-positions-explained/',
    '/volleyball-positions-explained/','/football-positions-explained/',
  ]){
    const path='/contact/?'+new URLSearchParams({source})+'#contact-form'
    const link=new URL(call('contextualInquiryHref',path,{}),'https://www.poxiol.com')
    assert.equal(link.hash,'#contact-form')
    assert.deepEqual([...link.searchParams], [['source',source]])
    const restored=call('contextFromPage',link.pathname,link.search)
    assert.deepEqual(restored,{source,product:'',style:'',sport:''})
    const body=new FormData()
    call('appendInquiryContext',body,restored)
    assert.deepEqual(Object.fromEntries(body),{originPage:source})
    assert.equal(call('contextFromPage','/contact/','?source='+source+'private/').source,'')
    assert.equal(call('contextFromPage','/contact/','?source='+source+'&source=/').source,'')
  }
})

for(const [source,product,sport,oldLabel] of [
  ['/oem-soccer-apparel-manufacturer/','Soccer Uniforms','Soccer'],
  ['/oem-basketball-apparel-manufacturer/','Basketball Uniforms','Basketball'],
  ['/custom-soccer-uniforms-for-academies/','Soccer Uniforms','Soccer','Soccer Uniforms For Academies'],
  ['/products/training-wear/','Training Sets','','Training Wear'],
]){
  test(`${source} carries the reviewed product and page to each inquiry without leaking query text`,()=>{
    const context={source,product,sport,style:''}
    assert.deepEqual(call('contextFromPage',source,'?product=arbitrary&email=private'),context)
    for(const route of ['/get-quote/','/free-mockup/','/sample-order/','/contact/']){
      const href=new URL(call('contextualInquiryHref',route,context),'https://www.poxiol.com')
      assert.equal(href.pathname,route)
      assert.equal(href.searchParams.get('source'),source)
      assert.deepEqual(call('contextFromPage',route,href.search),context)
      if(oldLabel){
        href.searchParams.set('product',oldLabel)
        assert.deepEqual(call('contextFromPage',route,href.search),context)
      }
    }
  })
}

test('training styles survive canonical product mapping and similar unapproved paths stay empty',()=>{
  const query='?product=Training+Wear&style=pro-training-tracksuit&source=/products/training-wear/'
  assert.deepEqual(call('contextFromPage','/free-mockup/',query),{source:'/products/training-wear/',product:'Training Sets',sport:'',style:'pro-training-tracksuit'})
  assert.equal(call('contextFromPage','/get-quote/','?source=/oem-soccer-apparel-manufacturer-private/').source,'')
  assert.equal(call('contextFromPage','/get-quote/','?source=/oem-soccer-apparel-manufacturer/&source=/').source,'')
  assert.equal(call('contextFromPage','/get-quote/','?product=Training+Wear+Solution&source=/solutions/').product,'Training Wear Solution')
})

for (const [route,product] of [['/oem-odm/','OEM / ODM Teamwear'],['/private-label-teamwear/','Private Label Teamwear']]) {
  test(`${route} keeps its public program context through inquiry switching without copying page query data`, () => {
    const context = call('contextFromPage',route,'?product=Unexpected&email=synthetic%40example.invalid&sport=Soccer')
    assert.deepEqual(context,{product,sport:'',style:'',source:route})
    const quote = new URL(call('contextualInquiryHref','/get-quote/',context),'https://www.poxiol.com')
    assert.equal(quote.hash,'#quote-form')
    const next = call('contextFromPage',quote.pathname,quote.search)
    assert.deepEqual(next,context)
    const sample = new URL(call('contextualInquiryHref','/sample-order/',next),quote)
    assert.equal(sample.searchParams.get('product'),product)
    assert.equal(sample.searchParams.get('source'),route)
    assert.equal(sample.searchParams.has('email'),false)
    assert.equal(sample.searchParams.has('sport'),false)
  })
}

test('product page context derives a public reference and supported sport', () => {
  assert.deepEqual(call('contextFromPage', '/products/basketball-uniforms/', ''), basketball)
  assert.equal(call('contextFromPage', '/products/soccer-jerseys/', '').sport, 'Soccer')
  assert.equal(call('contextFromPage', '/products/baseball-uniforms/', '').sport, 'Baseball & Softball')
  assert.equal(call('contextFromPage', '/products/team-accessories/', '').sport, '')
})
test('American Football and Rugby remain distinct inquiry sports', () => {
  assert.equal(call('contextFromPage', '/custom-american-football-uniforms/', '').sport, 'American Football')
  assert.equal(call('contextFromPage', '/custom-rugby-uniforms/', '').sport, 'Rugby')
})
test('soccer quote links fill the published dropdown option, including legacy links', () => {
  const soccer = {product: 'Soccer Uniforms', sport: 'Soccer', style: '', source: '/products/soccer-jerseys/'}
  assert.deepEqual(call('contextFromPage', soccer.source), soccer)
  const oldLink = call('contextualInquiryHref', '/get-quote/', {...soccer, product:'Soccer Jerseys'})
  assert.deepEqual(call('contextFromPage', '/get-quote/', new URL(oldLink, 'https://www.poxiol.com').search), soccer)
  assert.equal(call('contextFromPage', '/get-quote/', '?product=Soccer+Uniform+Solution&source=/solutions/').product, 'Soccer Uniform Solution')
})
test('product CTA preserves intent, adds context and reaches the correct form', () => {
  const url = new URL(call('contextualInquiryHref', '/free-mockup/', basketball), 'https://www.poxiol.com')
  assert.equal(url.pathname, '/free-mockup/')
  assert.equal(url.hash, '#free-mockup-form')
  assert.deepEqual(Object.fromEntries(url.searchParams), {product:'Basketball Uniforms',sport:'Basketball',source:'/products/basketball-uniforms/'})
  assert.equal(new URL(call('contextualInquiryHref', '/sample-order/', basketball), url).hash, '#sample-request-form')
})
test('product CTA retains only safe Google Ads campaign provenance', () => {
  const url = new URL(call('contextualInquiryHref', '/sample-order/', {
    ...basketball,
    adsAttribution:{gclid:'AbC_123456789-xy.z',utm_source:'google',utm_medium:'cpc',utm_campaign:'buyer@example.com',landing_path:'/products/basketball-uniforms/'},
  }), 'https://www.poxiol.com')
  assert.equal(url.searchParams.get('gclid'),'AbC_123456789-xy.z')
  assert.equal(url.searchParams.get('utm_source'),'google')
  assert.equal(url.searchParams.get('utm_medium'),'cpc')
  assert.equal(url.searchParams.has('utm_campaign'),false)
  assert.equal(url.searchParams.has('landing_path'),false)
})
test('homepage CTA retains safe Google Ads provenance even without product context', () => {
  const url = new URL(call('contextualInquiryHref','/sample-order/',{adsAttribution:{utm_source:'google',utm_medium:'cpc'}}),'https://www.poxiol.com')
  assert.equal(url.searchParams.get('utm_source'),'google')
  assert.equal(url.searchParams.get('utm_medium'),'cpc')
  assert.equal(url.hash,'#sample-request-form')
})
test('an explicit solution or style beats generic page context', () => {
  const href = '/get-quote/?product=Soccer+Uniform+Solution&sport=Soccer&style=away-kit'
  const url = new URL(call('contextualInquiryHref', href, {product:'Teamwear Solutions',source:'/solutions/',sport:'',style:''}), 'https://www.poxiol.com')
  assert.equal(url.searchParams.get('product'), 'Soccer Uniform Solution')
  assert.equal(url.searchParams.get('sport'), 'Soccer')
  assert.equal(url.searchParams.get('style'), 'away-kit')
  assert.equal(url.searchParams.get('source'), '/solutions/')
})
test('form query round-trip survives changing inquiry path without inventing a new origin', () => {
  const ctx = call('contextFromPage', '/free-mockup/', '?product=Basketball+Uniforms&sport=Basketball&source=%2Fproducts%2Fbasketball-uniforms%2F')
  assert.deepEqual(ctx, basketball)
  const url = new URL(call('contextualInquiryHref', '/get-quote/', ctx), 'https://www.poxiol.com')
  assert.equal(url.searchParams.get('source'), '/products/basketball-uniforms/')
  assert.equal(url.hash, '#quote-form')
})

test('approved buyer-role hints survive an inquiry handoff and ignore unknown values', () => {
  const team = call('contextFromPage', '/', '?buyerRole=Team%20%2F%20School%20%2F%20Club')
  assert.equal(team.buyerRole, 'Team / School / Club')
  const teamQuote = new URL(call('contextualInquiryHref', '/get-quote/', team), 'https://www.poxiol.com')
  assert.equal(teamQuote.searchParams.get('buyerRole'), 'Team / School / Club')

  const brand = call('contextFromPage', '/', '?buyerRole=Brand%20%2F%20Reseller')
  assert.equal(brand.buyerRole, 'Brand / Reseller')
  assert.equal(call('contextFromPage', '/', '?buyerRole=Unknown').buyerRole, undefined)
})
test('query data cannot introduce external origins, markup, personal values or invalid sport', () => {
  const ctx = call('contextFromPage', '/get-quote/', '?product=buyer%40example.com&style=%3Cscript%3E&sport=Invalid&source=https%3A%2F%2Fevil.example%2F')
  assert.deepEqual(ctx, {product:'',style:'',sport:'',source:''})
  assert.equal(call('publicSourcePath', 'https://www.poxiol.com/products/basketball-uniforms/?email=buyer@example.com#private'), '/products/basketball-uniforms/')
  assert.equal(call('publicSourcePath', '//evil.example/private'), '')
  assert.equal(call('publicSourcePath', '/products/%2e%2e/private/'), '')
})
test('unknown product, style, duplicate fields and fake origin cannot reach links, even as plain text', () => {
  for (const search of [
    '?product=Private+Name&style=private-name&source=/private-name/',
    '?product=123+456+789&style=123-456-789&source=/products/123-456-789/',
    '?product=Basketball+Uniforms&product=private&source=/products/&source=/secret/&sport=Soccer&sport=Other',
  ]) {
    const ctx=call('contextFromPage','/get-quote/',search)
    assert.deepEqual(ctx,{product:'',style:'',sport:'',source:''})
    assert.equal(call('contextualInquiryHref','/contact/'+search,ctx),'/contact/#contact-form')
    assert.doesNotMatch(call('contextualWhatsAppHref','https://wa.me/8613055646888',ctx,'quote'),/Private|123-456|secret/i)
  }
})
test('public products, styles, older program and campaign links remain valid', () => {
  for(const [product,source,style] of [
    ['Rugby - Warm-Up & Training','/products/','home-kit'],
    ['Private Label Teamwear','/customization/private-label/',''],
    ['Basketball Uniforms','/guides/custom-basketball-uniform-cost-factors/','storm-court-basketball-set'],
    ['School & District Multi-Sport Program','/solutions/','away-kit'],
  ]){
    const hint={product,source,style}
    assert.deepEqual(call('contextFromPage','/get-quote/',new URLSearchParams(hint).toString()),{...hint,sport:''})
  }
})
test('unrelated links, direct forms and same-page anchors stay unchanged', () => {
  for (const href of ['/factory/', '#quote-form', 'https://example.com/get-quote/', '/get-quote/']) {
    const context = href === '/get-quote/' ? {} : basketball
    assert.equal(call('contextualInquiryHref', href, context), href)
  }
})
test('WhatsApp includes public product, path and intent without forwarding arbitrary query data', () => {
  const url = new URL(call('contextualWhatsAppHref', 'https://wa.me/8613055646888?text=Hello', basketball, 'quote'))
  assert.equal(url.host, 'wa.me')
  assert.equal(url.pathname, '/8613055646888')
  assert.match(url.searchParams.get('text'), /Basketball Uniforms/)
  assert.match(url.searchParams.get('text'), /quote/i)
  assert.match(url.searchParams.get('text'), /https:\/\/www\.poxiol\.com\/products\/basketball-uniforms\//)
  assert.equal(call('contextualWhatsAppHref', 'https://example.com/', basketball, 'quote'), 'https://example.com/')
})

test('a program label alone does not hide the sport when switching to WhatsApp or general inquiry', () => {
  const context = {...basketball,product:'Teamwear Program',source:'/solutions/'}
  const wa = new URL(call('contextualWhatsAppHref','https://wa.me/8613055646888',context,'contact'))
  assert.match(wa.searchParams.get('text'),/Basketball/)
  const body = new FormData()
  call('appendInquiryContext',body,context)
  assert.equal(body.get('sourceSport'),'Basketball')
})
test('submission records the buyer-edited reference and separate original source', () => {
  const body = new FormData()
  body.set('sport', 'Soccer')
  body.set('intent', 'quote')
  call('appendInquiryContext', body, {...basketball, product:'Training tops', style:'updated-look'})
  assert.deepEqual(Object.fromEntries(body), {sport:'Soccer',intent:'quote',requested_product:'Training tops',selected_style:'updated-look',originPage:'/products/basketball-uniforms/',sourceSport:'Basketball'})
})
test('clearing a suggested reference does not silently restore it in the payload', () => {
  const body = new FormData()
  call('appendInquiryContext', body, {...basketball, product:'',style:''})
  assert.equal(body.has('requested_product'), false)
  assert.equal(body.has('selected_style'), false)
  assert.equal(body.get('originPage'), '/products/basketball-uniforms/')
})

test('buyer-edited international references are retained in private submission, not put in a URL', () => {
  const body = new FormData()
  call('appendInquiryContext', body, {...basketball,product:'Équipe 青年队',style:'Saison été'})
  assert.equal(body.get('requested_product'),'Équipe 青年队')
  assert.equal(body.get('selected_style'),'Saison été')
})
