import {sourcingEntries} from '../inquiry-entries.ts'

export type AnalyticsEventName =
  | 'page_view'
  | 'form_start'
  | 'form_submit'
  | 'generate_lead'
  | 'sample_form_start'
  | 'sample_application_submitted'
  | 'whatsapp_click'
  | 'email_click'
  | 'free_mockup_click'
  | 'get_quote_click'
  | 'file_select'
  | 'file_upload'
  | 'form_step_view'
  | 'form_step_complete'
  | 'form_validation_error'
  | 'alibaba_click'
  | 'product_view'
  | 'product_category_view'
  | 'guide_view'
  | 'qualify_lead'
  | 'close_convert_lead'
  | 'planner_open'
  | 'planner_ready'
  | 'planner_apply'
  | 'planner_download'
  | 'planner_action'

// Public scenario identifiers only. Keep the allowlist independent of form inputs.
const plannerModes = ['soccer','basketball','training','teamwear','label','reorder'] as const
export type PlannerMode = typeof plannerModes[number]
export function isPlannerMode(value: unknown): value is PlannerMode {
  return plannerModes.some(mode => mode === value)
}
const plannerItems = ['brief','roster','sample','comparison','teams','compare','reorder'] as const
export type PlannerItem = typeof plannerItems[number]
export function isPlannerItem(value: unknown): value is PlannerItem {
  return plannerItems.some(item => item === value)
}

export type AnalyticsEventParams = Record<string, string | number | boolean | undefined>

export type LeadType = 'free_mockup' | 'factory_quote' | 'production_sample' | 'general_inquiry'

export type LeadFormId =
  | 'free_mockup_form'
  | 'factory_quote_form'
  | 'production_sample_form'
  | 'general_inquiry_form'
  | 'homepage_project_inquiry'

export type LeadEventContext = {
  lead_type: LeadType
  form_id: LeadFormId
  form_type: string
}

export type FormStep = 'products' | 'delivery' | 'contact'
export type ValidationSection = FormStep | 'file' | 'form'
export type FormEventDetails = {
  // An empty object used by identity, never a product, a file or a serializable identifier.
  quote_plan?: object | null
  origin_page?: string
  entry_product?: string
  form_step?: FormStep
  validation_section?: ValidationSection
}

const formOriginPages = [
  ...sourcingEntries.map(entry => entry.source),
  '/', '/solutions/', '/products/basketball-uniforms/', '/products/soccer-jerseys/',
  '/customization/private-label/', '/private-label-teamwear/', '/oem-odm/',
  '/products/training-wear/', '/oem-soccer-apparel-manufacturer/',
  '/oem-basketball-apparel-manufacturer/', '/custom-soccer-uniforms-for-academies/',
  '/what-the-a-and-c-mean-on-a-jersey/', '/basketball-positions-explained/',
  '/volleyball-positions-explained/', '/football-positions-explained/',
] as const
const analyticsEntryProducts = [
  'Private Label Teamwear', 'OEM / ODM Teamwear', 'Training Sets', 'Teamwear Solutions',
  ...sourcingEntries.map(entry => entry.product),
] as const

export function normalizeFormOriginPage(value: string | undefined): string | undefined {
  return formOriginPages.find(origin => origin === value)
}

export function normalizeAnalyticsEntryProduct(value: string | undefined): string | undefined {
  return analyticsEntryProducts.find(product => product === value)
}

const leadTypeByFormId: Record<LeadFormId, LeadType> = {
  free_mockup_form: 'free_mockup',
  factory_quote_form: 'factory_quote',
  production_sample_form: 'production_sample',
  general_inquiry_form: 'general_inquiry',
  homepage_project_inquiry: 'free_mockup',
}

export function createLeadEventContext(formId: LeadFormId, formType: string): LeadEventContext {
  return {lead_type: leadTypeByFormId[formId], form_id: formId, form_type: formType}
}

export const CTA_LOCATIONS = [
  'header',
  'hero',
  'product_section',
  'factory_section',
  'case_study',
  'form_recovery',
  'sticky_mobile',
  'footer',
] as const

export type CtaLocation = (typeof CTA_LOCATIONS)[number]

export function normalizeCtaLocation(value: string | undefined): CtaLocation | undefined {
  return CTA_LOCATIONS.find(location => location === value)
}

export type AnalyticsAttribution = {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  landing_page?: string
}

export function buildAttributionFromUrl(href: string): AnalyticsAttribution {
  const url = new URL(href)
  return {
    utm_source: url.searchParams.get('utm_source') || undefined,
    utm_medium: url.searchParams.get('utm_medium') || undefined,
    utm_campaign: url.searchParams.get('utm_campaign') || undefined,
    utm_content: url.searchParams.get('utm_content') || undefined,
    landing_page: url.pathname,
  }
}

const allowedParameterNames = new Set([
  'planner_mode',
  'planner_item',
  'quote_path',
  'page_path',
  'page_title',
  'content_type',
  'content_slug',
  'sport',
  'product_category',
  'product_slug',
  'buyer_type',
  'lead_type',
  'form_id',
  'form_type',
  'cta_location',
  'link_domain',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'landing_page',
  'origin_page',
  'entry_product',
  'form_step',
  'validation_section',
])

const forbiddenValuePattern = /@|(?:\+?\d[\d\s().-]{6,}\d)/i

export function sanitizeEventParams(params: AnalyticsEventParams): AnalyticsEventParams {
  return Object.fromEntries(
    Object.entries(params).filter(([name, value]) => {
      if (!allowedParameterNames.has(name) || value === undefined) return false
      if (typeof value === 'string' && forbiddenValuePattern.test(value)) return false
      if (name === 'planner_mode') return isPlannerMode(value)
      if (name === 'planner_item') return isPlannerItem(value)
      if (name === 'quote_path') return value === 'direct' || value === 'planned' || value === 'unknown'
      if (name === 'origin_page') return typeof value === 'string' && Boolean(normalizeFormOriginPage(value))
      if (name === 'entry_product') return typeof value === 'string' && Boolean(normalizeAnalyticsEntryProduct(value))
      if (name === 'page_path' || name === 'landing_page') return typeof value === 'string' && /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/i.test(value)
      if (name.startsWith('utm_')) return typeof value === 'string' && /^[a-z0-9][a-z0-9._-]{0,99}$/i.test(value)
      return true
    }),
  )
}

export function normalizeUtmValue(value: string | undefined): string {
  const normalized = String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100)
  if (!normalized || forbiddenValuePattern.test(String(value || ''))) return ''
  return normalized
}

export function analyticsTrafficTypeFromUrl(href: string): 'internal' | undefined {
  try {
    const url = new URL(href)
    const source = normalizeUtmValue(url.searchParams.get('utm_source') || undefined)
    const medium = normalizeUtmValue(url.searchParams.get('utm_medium') || undefined)
    return source === 'poxiol-team' && medium === 'internal-test' ? 'internal' : undefined
  } catch {
    return undefined
  }
}

export function buildAnalyticsTagConfig(debugMode: boolean, trafficType: 'internal' | undefined) {
  return {
    send_page_view: false,
    debug_mode: debugMode,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...(trafficType ? {traffic_type: trafficType} : {}),
  }
}

export function classifyOutboundLink(href: string): AnalyticsEventName | null {
  const normalized = href.trim().toLowerCase()
  if (normalized.startsWith('mailto:')) return 'email_click'
  try {
    const url = new URL(normalized)
    if (!['http:', 'https:'].includes(url.protocol)) return null
    if (['wa.me', 'api.whatsapp.com'].includes(url.hostname)) return 'whatsapp_click'
    if (url.hostname === 'alibaba.com' || url.hostname.endsWith('.alibaba.com')) return 'alibaba_click'
  } catch { return null }
  return null
}

export function shouldEnableAnalytics(input: {
  analyticsEnabled: boolean
  ga4Enabled: boolean
  measurementId: string
  nodeEnv?: string
  contentSource?: string
  cloudflarePages?: string
  cloudflareBranch?: string
}): boolean {
  return Boolean(
    input.analyticsEnabled &&
      input.ga4Enabled &&
      /^G-[A-Z0-9]+$/.test(input.measurementId) &&
      input.nodeEnv === 'production' &&
      input.contentSource !== 'sanity-preview' &&
      input.cloudflarePages === '1' &&
      input.cloudflareBranch === 'main',
  )
}

export function shouldEnableClarity(input: {
  analyticsEnabled: boolean
  projectId: string
  nodeEnv?: string
  contentSource?: string
  cloudflarePages?: string
  cloudflareBranch?: string
}): boolean {
  return Boolean(
    input.analyticsEnabled &&
      /^[a-z0-9]{8,20}$/.test(input.projectId) &&
      input.nodeEnv === 'production' &&
      input.contentSource !== 'sanity-preview' &&
      input.cloudflarePages === '1' &&
      input.cloudflareBranch === 'main',
  )
}

export function buildUtmUrl(input: {
  destination: string
  source: string
  medium: string
  campaign: string
  content?: string
  term?: string
}): string {
  const url = new URL(input.destination)
  const values = {
    utm_source: normalizeUtmValue(input.source),
    utm_medium: normalizeUtmValue(input.medium),
    utm_campaign: normalizeUtmValue(input.campaign),
    utm_content: normalizeUtmValue(input.content),
    utm_term: normalizeUtmValue(input.term),
  }
  for (const [name, value] of Object.entries(values)) {
    if (value) url.searchParams.set(name, value)
  }
  return url.toString()
}
