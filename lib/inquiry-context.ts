import {PROJECT_SPORT_OPTIONS, V8_CONVERSION_ENTRIES, type V8ConversionIntent} from './v8/leads.ts'
import {googleAdsAttributionQuery, sanitizeGoogleAdsAttribution, type GoogleAdsAttribution} from './google-ads-attribution.ts'

import {factoryQuestions} from './factory-review.ts'
import {sourcingEntries, sourcingEntryFor} from './inquiry-entries.ts'

export type BuyerRoleHint = 'Team / School / Club' | 'Brand / Reseller'
export type InquiryContext = {product: string; sport: string; style: string; source: string; review?: string; buyerRole?: BuyerRoleHint; adsAttribution?: GoogleAdsAttribution}
const empty: InquiryContext = {product: '', sport: '', style: '', source: ''}
const site = 'https://www.poxiol.com'
const buyerRoleHints: readonly BuyerRoleHint[] = ['Team / School / Club', 'Brand / Reseller']
export function isBuyerRoleHint(value: unknown): value is BuyerRoleHint {
  return buyerRoleHints.some(role => value === role)
}

// Only public path/reference data crosses a CTA. Never forward arbitrary queries,
// names, email addresses, phone numbers, message text or external origin URLs.
export function publicSourcePath(value: string) {
  if (!value || value.length > 500 || /[%\\]/.test(value) || value.startsWith('//')) return ''
  try {
    const url = new URL(value, site)
    if (url.origin !== site || !/^\/(?:[a-z0-9][a-z0-9-]*\/)*[a-z0-9-]*\/?$/.test(url.pathname)) return ''
    return url.pathname === '/' ? '/' : `${url.pathname.replace(/\/+$/, '')}/`
  } catch { return '' }
}

function reference(value: string | null | undefined) {
  const text = (value || '').trim()
  return text.length <= 120 && /^[a-zA-Z0-9][a-zA-Z0-9 ._&/()'-]*$/.test(text) && !/\d{7,}/.test(text) ? text : ''
}
function clean(context: Partial<InquiryContext>): InquiryContext {
  const buyerRole = isBuyerRoleHint(context.buyerRole) ? context.buyerRole : undefined
  const source = publicSourcePath(context.source || '')
  const product = reference(context.product)
  // Match old labels only on their own pages. Solution and style names stay intact.
  const dropdownProduct = source === '/products/training-wear/' && product === 'Training Wear' ? 'Training Sets'
    : source === '/products/running-track-uniforms/' && product === 'Running Track Uniforms' ? 'Running & Track Uniforms'
    : source === '/products/soccer-jerseys/' && product === 'Soccer Jerseys' ? 'Soccer Uniforms'
    : source === '/custom-soccer-uniforms-for-academies/' && product === 'Soccer Uniforms For Academies' ? 'Soccer Uniforms'
    : product
  return {
    product: dropdownProduct,
    ...(context.review && source!=='/sample-order/' && factoryQuestions(source,context.review) ? {review:context.review} : {}),
    style: reference(context.style),
    sport: PROJECT_SPORT_OPTIONS.includes(context.sport as typeof PROJECT_SPORT_OPTIONS[number]) ? context.sport! : '',
    source,
    ...(buyerRole ? {buyerRole} : {}),
  }
}
// Treat inbound URL hints as public catalogue references, never as free text.
// Keep the published programme, style and legacy redirect links usable.
const referencePages = new Set([
  '/', '/products/', '/solutions/', '/oem-odm/', '/private-label-teamwear/', '/customization/private-label/',
  '/sample-order/', '/quality-control-process/',
  ...sourcingEntries.map(entry => entry.source),
  '/oem-soccer-apparel-manufacturer/', '/oem-basketball-apparel-manufacturer/',
  '/what-the-a-and-c-mean-on-a-jersey/', '/basketball-positions-explained/',
  '/volleyball-positions-explained/', '/football-positions-explained/',
  ...['basketball-uniforms','cricket-uniforms','hoodies-jackets','rugby-uniforms','running-track-uniforms',
      'soccer-jerseys','team-accessories','training-wear','warm-up-wear','baseball-uniforms'].map(slug => '/products/'+slug+'/'),
  ...['baseball-jerseys-for-clubs','baseball-softball-uniforms','basketball-jerseys-melbourne',
      'basketball-uniforms-for-schools','soccer-kits-london','soccer-uniforms-for-academies',
      'teamwear-new-york','volleyball-uniforms-for-schools','american-football-uniforms',
      'rugby-uniforms'].map(slug => '/custom-'+slug+'/'),
])
const referenceProducts = new Set([
  'Basketball Uniform Solution', 'Soccer Uniform Solution', 'Training Wear Solution', 'Hoodie & Jacket Solution',
  'League & Season Program', 'School & District Multi-Sport Program', 'Reseller Repeat-Order Program',
  'Teamwear Package Solution', 'Private Label Teamwear Solution', 'Teamwear Solutions', 'Private Label Teamwear',
  'OEM / ODM Teamwear', 'Soccer Jerseys', 'Soccer Uniforms', 'Running & Track Uniforms', 'Hoodies & Jackets',
  'Warm-Up Wear', 'Training Sets', 'Teamwear Reorder', 'Full Teamwear', 'Teamwear Program',
  'Teamwear sample', ...sourcingEntries.map(entry => entry.product),
  'Training Wear', 'Running Track Uniforms', 'Soccer Uniforms For Academies',
  ...PROJECT_SPORT_OPTIONS.flatMap(sport => [' Teamwear Program',' - Match Day',' - Warm-Up & Training',' - Off-Field & Travel'].map(suffix => sport + suffix)),
  ...Array.from(referencePages).filter(path => path.startsWith('/products/') || path.startsWith('/custom-'))
    .map(path => contextFromPage(path).product),
])
const referenceStyles = new Set([
  'home-kit','away-kit','american-football-concept','baseball-uniform-concept','black-motion-training-set',
  'elite-tech-hoodie','esports-jersey-concept','golf-polo-concept','navy-travel-set','pro-gear-bag',
  'pro-training-tracksuit','rugby-jersey-concept','running-singlet-concept','storm-court-basketball-set',
  'metro-blue-basketball-set','red-impact-basketball-set','training-tracksuit-concept','united-field-soccer-kit',
  'navy-crest-soccer-kit','city-red-soccer-kit','volleyball-set-concept',
])
function fromQuery(search: string) {
  const q = new URLSearchParams(search)
  const one = (key: string) => q.getAll(key).length === 1 ? q.get(key)! : ''
  const source = publicSourcePath(one('source'))
  return clean({
    product: referenceProducts.has(one('product')) ? one('product') : '',
    style: referenceStyles.has(one('style')) ||
      (source === '/products/basketball-uniforms/' && one('product')==='Basketball Uniforms' && one('sport')==='Basketball' && one('style')==='POXIOL-RP-001')
        ? one('style') : '',
    source: referencePages.has(source) ? source : '',
    review: one('review'), sport: one('sport'), buyerRole: one('buyerRole') as BuyerRoleHint,
  })
}

export function contextFromPage(pathname: string, search = ''): InquiryContext {
  const path = publicSourcePath(pathname)
  if (V8_CONVERSION_ENTRIES.some(entry => entry.path === path)) return fromQuery(search)
  if (path === '/') return fromQuery(search)
  const sourcing = sourcingEntryFor(path)
  if (sourcing) return {...empty, product:sourcing.product, sport:sourcing.sport, source:path}
  // Two catalogue cards share a canonical page. Only an exact, single garment
  // choice can change its default. Ignore any other details supplied in the URL.
  if (path === '/products/training-wear/') {
    const products = new URLSearchParams(search).getAll('product')
    return {...empty, source:path, product:products.length === 1 && products[0] === 'Warm-Up Wear' ? 'Warm-Up Wear' : 'Training Sets'}
  }
  if (path === '/solutions/') return {...empty, product:'Teamwear Solutions',source:path}
  if (path === '/oem-odm/') return {...empty, product:'OEM / ODM Teamwear',source:path}
  if (path === '/oem-soccer-apparel-manufacturer/') return {...empty, product:'Soccer Uniforms',sport:'Soccer',source:path}
  if (path === '/oem-basketball-apparel-manufacturer/') return {...empty, product:'Basketball Uniforms',sport:'Basketball',source:path}
  if (path === '/private-label-teamwear/') return {...empty, product:'Private Label Teamwear',source:path}
  if (!path.startsWith('/products/') && !/^\/custom-[a-z0-9-]+\/$/.test(path)) return {...empty}
  const slug = path.split('/').filter(Boolean).at(-1) || ''
  if (slug === 'products') return {...empty}
  const sport = /basketball/.test(slug) ? 'Basketball'
    : /soccer/.test(slug) ? 'Soccer'
    : /baseball|softball/.test(slug) ? 'Baseball & Softball'
    : /track-field|running|marathon/.test(slug) ? 'Track & Field'
    : /badminton/.test(slug) ? 'Badminton'
    : /volleyball/.test(slug) ? 'Volleyball'
    : /american-football/.test(slug) ? 'American Football'
    : /rugby/.test(slug) ? 'Rugby'
    : /ice-hockey/.test(slug) ? 'Ice Hockey'
    : /tennis/.test(slug) ? 'Tennis'
    : /cricket/.test(slug) ? 'Cricket'
    : /golf/.test(slug) ? 'Golf' : ''
  return clean({product:slug.replace(/^custom-/, '').replace(/-/g,' ').replace(/\b\w/g,char=>char.toUpperCase()),sport,style:'',source:path})
}

export function contextualInquiryHref(href: string, context: Partial<InquiryContext>) {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  const url = new URL(href, site)
  const entry = V8_CONVERSION_ENTRIES.find(item => item.path === url.pathname)
  if (!entry) return href
  const explicit = fromQuery(url.search)
  const base = clean(context)
  // A question about printing or reports is not a garment to quote or sample.
  // Keep its provenance if the buyer chooses a different action in the footer.
  const sourcing = sourcingEntryFor(base.source)
  const topicOnly = sourcing?.intent === 'contact' && sourcing.product === base.product && entry.intent !== 'contact'
  const merged = clean({
    product:explicit.product || (topicOnly ? '' : base.product), sport:explicit.sport || base.sport,
    style:explicit.style || base.style, source:explicit.source || base.source,
    review:explicit.review || base.review,
    buyerRole:explicit.buyerRole || base.buyerRole,
  })
  const attributionQuery = googleAdsAttributionQuery({...sanitizeGoogleAdsAttribution(url),...context.adsAttribution})
  if (!Object.values(merged).some(Boolean) && !attributionQuery.toString()) {
    return url.search ? entry.path + '#' + entry.formAnchorId : href
  }
  const query = new URLSearchParams()
  for (const [name,value] of [['product',merged.product],['sport',merged.sport],['style',merged.style],['source',merged.source],['buyerRole',merged.buyerRole],['review',merged.review]] as const) if (value) query.set(name,value)
  attributionQuery.forEach((value,name) => query.set(name,value))
  return `${entry.path}?${query}#${entry.formAnchorId}`
}

export function contextualWhatsAppHref(href: string, context: Partial<InquiryContext>, intent?: V8ConversionIntent) {
  let url: URL
  try { url = new URL(href) } catch { return href }
  if (url.origin !== 'https://wa.me' || url.pathname !== '/8613055646888') return href
  const safe = clean(context)
  if (!Object.values(safe).some(Boolean) && !intent) return href
  const action = intent ?? sourcingEntryFor(safe.source)?.intent
  const purpose = action === 'quote' ? 'a quote' : action === 'sample' ? 'a sample' : action === 'mockup' ? 'a mockup' : 'a question'
  const text = [`Hello POXIOL, I would like to discuss ${purpose}.`, safe.product ? `Page reference: ${safe.product}.` : '', safe.sport ? `Page sport: ${safe.sport}.` : '', safe.style ? `Page style reference: ${safe.style}.` : '', safe.source ? `Page: ${site}${safe.source}` : ''].filter(Boolean).join(' ')
  url.search = new URLSearchParams({text}).toString()
  return url.toString()
}

export function appendInquiryContext(body: FormData, context: Partial<InquiryContext>) {
  const safe = clean(context)
  // Buyer edits belong only in the private submission, not in link query data.
  const product = (context.product || '').trim().slice(0,120)
  const style = (context.style || '').trim().slice(0,120)
  if (product) body.set('requested_product',product)
  if (style) body.set('selected_style',style)
  if (safe.source) body.set('originPage',safe.source)
  if (safe.sport) body.set('sourceSport',safe.sport)
}
