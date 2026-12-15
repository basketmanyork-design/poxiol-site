'use client'

import type {PlannerMode, PlannerItem, AnalyticsAttribution, AnalyticsEventName, AnalyticsEventParams, CtaLocation, FormEventDetails, FormStep, LeadEventContext, ValidationSection} from './core'
import {isPlannerMode, isPlannerItem, buildAttributionFromUrl, normalizeAnalyticsEntryProduct, normalizeFormOriginPage, sanitizeEventParams} from './core'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    __poxiolAnalyticsEnabled?: boolean
  }
}

const firstTouchKey = 'poxiol.analytics.first-touch'
const sessionTouchKey = 'poxiol.analytics.session-touch'
const startedForms = new Set<string>()
const recordedSubmissions = new Set<string>()
const viewedFormSteps = new Set<string>()

// Ephemeral linkage across the same-tab handoff, including the explicit confirmation
// prompt for edited entries. Weak keys hold no references to the buyer's brief.
let plannerTags = new WeakMap<object, PlannerMode>()
const plannerEvents = new Set<string>()
function canMeasurePlanner() {
  return typeof window !== 'undefined' && window.__poxiolAnalyticsEnabled === true &&
    typeof window.gtag === 'function' && window.location.pathname === '/get-quote/'
}

export function tagPlannerBrief<T extends object>(value: T, mode: PlannerMode): T {
  if (canMeasurePlanner() && isPlannerMode(mode)) plannerTags.set(value, mode)
  return value
}

export function transferPlannerTag(input: unknown, validated: object) {
  if (!canMeasurePlanner() || !input || typeof input !== 'object') return
  const mode = plannerTags.get(input)
  if (mode) plannerTags.set(validated, mode)
}

export function trackPlanner(
  event: Extract<AnalyticsEventName, `planner_${string}`>, mode: PlannerMode, item?: PlannerItem,
) {
  if (!canMeasurePlanner() || !isPlannerMode(mode)) return
  if (item !== undefined && !isPlannerItem(item)) return
  const key = [event, mode, item].join(':')
  if (plannerEvents.has(key)) return
  try {
    trackEvent(event, {page_path:'/get-quote/', planner_mode:mode, planner_item:item})
    plannerEvents.add(key)
  } catch {
    // Optional analytics must not interrupt planning, downloads or a quote.
  }
}

export function recordAppliedPlan(brief: object, token: object) {
  if (!canMeasurePlanner()) return
  const mode = plannerTags.get(brief)
  if (!mode) return
  plannerTags.set(token, mode)
  trackPlanner('planner_apply', mode)
}

function quoteSource(token?: object | null): AnalyticsEventParams {
  if (token === undefined || !canMeasurePlanner()) return {}
  if (token === null) return {quote_path:'direct'}
  // An already applied plan without a current-consent tag cannot be attributed.
  const mode = plannerTags.get(token)
  return mode ? {quote_path:'planned', planner_mode:mode} : {quote_path:'unknown'}
}

function safeStorage(storage: Storage | undefined, key: string): AnalyticsAttribution {
  if (!storage) return {}
  try {
    const raw = storage.getItem(key)
    if (!raw) return {}
    const stored = JSON.parse(raw) as AnalyticsAttribution
    const landingPage = stored.landing_page
      ? new URL(stored.landing_page, 'https://www.poxiol.com').pathname
      : undefined
    return {
      utm_source: stored.utm_source,
      utm_medium: stored.utm_medium,
      utm_campaign: stored.utm_campaign,
      utm_content: stored.utm_content,
      landing_page: landingPage,
    }
  } catch {
    return {}
  }
}

function currentAttribution(): AnalyticsAttribution {
  if (typeof window === 'undefined') return {}
  try {
    const first = safeStorage(window.localStorage, firstTouchKey)
    const session = safeStorage(window.sessionStorage, sessionTouchKey)
    return {...first, ...session}
  } catch {
    return {}
  }
}

export function captureAttribution() {
  if (typeof window === 'undefined') return
  const attribution = buildAttributionFromUrl(window.location.href)
  const safe = sanitizeEventParams(attribution)
  if (!Object.keys(safe).length) return
  try {
    const existingFirstTouch = sanitizeEventParams(safeStorage(window.localStorage, firstTouchKey))
    if (Object.keys(existingFirstTouch).length) {
      window.localStorage.setItem(firstTouchKey, JSON.stringify(existingFirstTouch))
    } else {
      window.localStorage.setItem(firstTouchKey, JSON.stringify(safe))
    }
    // Contextual links use native navigation. Keep the original landing path on
    // a same-site handoff; an external or unknown visit gets its own attribution.
    const previous = sanitizeEventParams(safeStorage(window.sessionStorage, sessionTouchKey))
    const referrer = window.document?.referrer
    const internal = referrer && new URL(referrer).origin === new URL(window.location.href).origin
    window.sessionStorage.setItem(sessionTouchKey, JSON.stringify(internal && previous.landing_page ? previous : safe))
  } catch {
    // Storage denial must never block navigation or forms.
  }
}

export function clearAttributionStorage() {
  if (typeof window === 'undefined') return
  window.__poxiolAnalyticsEnabled = false
  plannerTags = new WeakMap()
  plannerEvents.clear()
  try {
    window.localStorage.removeItem(firstTouchKey)
  } catch {
    // Rejection remains effective in memory when storage is unavailable.
  }
  try {
    window.sessionStorage.removeItem(sessionTouchKey)
  } catch {
    // Rejection remains effective in memory when storage is unavailable.
  }
}

export function trackEvent(event: AnalyticsEventName, params: AnalyticsEventParams = {}) {
  if (typeof window === 'undefined' || !window.__poxiolAnalyticsEnabled || !window.gtag) return
  window.gtag('event', event, sanitizeEventParams({...currentAttribution(), ...params}))
}

export function trackPageView(pagePath: string, pageTitle: string) {
  trackEvent('page_view', {page_path: pagePath, page_title: pageTitle})
}

function formParams(context: LeadEventContext, details: FormEventDetails = {}): AnalyticsEventParams {
  return {
    ...context,
    ...(context.form_id === 'factory_quote_form' ? quoteSource(details.quote_plan) : {}),
    page_path: typeof window === 'undefined' ? '' : window.location.pathname,
    origin_page: normalizeFormOriginPage(details.origin_page),
    entry_product: normalizeAnalyticsEntryProduct(details.entry_product),
    form_step: details.form_step,
    validation_section: details.validation_section,
  }
}

export function trackFormStart(context: LeadEventContext, details?: FormEventDetails) {
  // Do not consume the first permitted edit, or replay earlier edits on opt-in.
  if (typeof window === 'undefined' || !window.__poxiolAnalyticsEnabled || !window.gtag) return
  const key = `${context.form_id}:${window.location.pathname}`
  if (startedForms.has(key)) return
  startedForms.add(key)
  trackEvent('form_start', formParams(context, details))
}

export function trackSampleFormStart(context: LeadEventContext, details?: FormEventDetails) {
  if (typeof window === 'undefined' || !window.__poxiolAnalyticsEnabled || !window.gtag) return
  const key = `sample:${context.form_id}:${window.location.pathname}`
  if (startedForms.has(key)) return
  startedForms.add(key)
  trackEvent('sample_form_start', formParams(context, details))
}

export function trackFormSubmit(context: LeadEventContext, submissionId: string, details?: FormEventDetails) {
  if (recordedSubmissions.has(`submit:${submissionId}`)) return
  recordedSubmissions.add(`submit:${submissionId}`)
  trackEvent('form_submit', formParams(context, details))
}

export function trackLead(context: LeadEventContext, submissionId: string, details?: FormEventDetails) {
  if (recordedSubmissions.has(`lead:${submissionId}`)) return
  recordedSubmissions.add(`lead:${submissionId}`)
  trackEvent('generate_lead', formParams(context, details))
}

export function trackSampleApplicationSubmitted(context: LeadEventContext, submissionId: string, details?: FormEventDetails) {
  if (recordedSubmissions.has(`sample-submitted:${submissionId}`)) return
  recordedSubmissions.add(`sample-submitted:${submissionId}`)
  trackEvent('sample_application_submitted', formParams(context, details))
}

export function trackFormStepView(context: LeadEventContext, step: FormStep, details?: FormEventDetails) {
  if (typeof window === 'undefined' || !window.__poxiolAnalyticsEnabled || !window.gtag) return
  const key = `${context.form_id}:${typeof window === 'undefined' ? '' : window.location.pathname}:${step}`
  if (viewedFormSteps.has(key)) return
  viewedFormSteps.add(key)
  trackEvent('form_step_view', formParams(context, {...details, form_step: step}))
}

export function trackFormStepComplete(context: LeadEventContext, step: FormStep, details?: FormEventDetails) {
  trackEvent('form_step_complete', formParams(context, {...details, form_step: step}))
}

export function trackFormValidationError(context: LeadEventContext, section: ValidationSection, details?: FormEventDetails) {
  trackEvent('form_validation_error', formParams(context, {...details, validation_section: section}))
}

export function trackOutboundClick(event: AnalyticsEventName, href: string, location?: CtaLocation) {
  let domain = ''
  try {
    domain = href.startsWith('mailto:') ? 'email' : new URL(href, window.location.origin).hostname
  } catch {
    domain = ''
  }
  trackEvent(event, {link_domain: domain, cta_location: location, page_path: window.location.pathname})
}

export function trackFileSelect(context: LeadEventContext, details?: FormEventDetails) {
  trackEvent('file_select', formParams(context, details))
}

export function trackFileUpload(context: LeadEventContext, submissionId: string, details?: FormEventDetails) {
  if (recordedSubmissions.has(`upload:${submissionId}`)) return
  recordedSubmissions.add(`upload:${submissionId}`)
  trackEvent('file_upload', formParams(context, details))
}

export function trackContentView(event: AnalyticsEventName, params: AnalyticsEventParams) {
  trackEvent(event, params)
}
