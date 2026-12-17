'use client'

import {useCallback, useEffect, useState} from 'react'
import {updateVisibleInquiryForms} from '@/lib/mobile-inquiry-visibility'
import {createPortal} from 'react-dom'
import Script from 'next/script'
import {usePathname} from 'next/navigation'
import {AnalyticsPreferences} from '@/components/privacy/AnalyticsPreferences'
import type {AnalyticsRuntimeConfig} from '@/lib/analytics/server'
import {
  analyticsTrafficTypeFromUrl,
  buildAnalyticsTagConfig,
  classifyOutboundLink,
  normalizeCtaLocation,
} from '@/lib/analytics/core'
import {captureAttribution, clearAttributionStorage, trackEvent, trackOutboundClick, trackPageView} from '@/lib/analytics/client'
import {
  clearAnalyticsPermission,
  persistAnalyticsPermissionSafely,
  readAnalyticsPermissionSafely,
  type AnalyticsPermission,
} from '@/lib/privacy/analytics-permission'

let lastPageView = ''

// Accessing window.localStorage itself can throw before the permission helper
// gets to handle an unavailable store. Dereference it inside the guarded call.
const permissionStorage = {
  getItem: (key: string) => window.localStorage.getItem(key),
  setItem: (key: string, value: string) => window.localStorage.setItem(key, value),
  removeItem: (key: string) => window.localStorage.removeItem(key),
}

function AnalyticsRuntime() {
  const pathname = usePathname()

  useEffect(() => {
    captureAttribution()
    window.dispatchEvent(new Event('poxiol:analytics-ready'))
  }, [])

  useEffect(() => {
    if (!pathname || lastPageView === pathname) return
    lastPageView = pathname
    window.gtag?.('set', {page_location: window.location.origin + pathname})
    trackPageView(pathname, document.title)
  }, [pathname])

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      const href = anchor.href || anchor.getAttribute('href') || ''
      const outboundEvent = classifyOutboundLink(href)
      const location = normalizeCtaLocation(anchor.dataset.analyticsLocation)
      if (outboundEvent) trackOutboundClick(outboundEvent, href, location)
      if (anchor.pathname === '/free-mockup/' || anchor.pathname === '/get-quote/') {
        trackEvent(anchor.pathname === '/free-mockup/' ? 'free_mockup_click' : 'get_quote_click', {
          cta_location: location,
          page_path: pathname,
        })
      }
    }
    document.addEventListener('click', handleClick, {capture: true})
    return () => document.removeEventListener('click', handleClick, {capture: true})
  }, [pathname])

  return null
}

export function AnalyticsProvider({
  config,
  initialPermission = 'unknown',
}: {
  config: AnalyticsRuntimeConfig
  initialPermission?: AnalyticsPermission
}) {
  const [permission, setPermission] = useState<AnalyticsPermission>(initialPermission)
  const [trafficType, setTrafficType] = useState<'internal' | undefined>(undefined)
  const [runtimeReady, setRuntimeReady] = useState(false)
  const [inlineChoices, setInlineChoices] = useState<HTMLElement | null>(null)
  const [homeChoices, setHomeChoices] = useState<HTMLElement | null>(null)
  const pathname = usePathname()

  // Leave both choices available without covering required controls or the
  // virtual keyboard. The single live form on each conversion page owns a slot.
  useEffect(() => {
    setInlineChoices(null)
    setHomeChoices(document.querySelector<HTMLElement>('[data-home-privacy]'))
    const slot = document.querySelector<HTMLElement>('[data-inquiry-preferences]')
    const form = slot?.closest('[data-inquiry-form]')
    if (!slot || !form || typeof IntersectionObserver === 'undefined') return
    // The expanded planning area shares the quote form's existing inline privacy
    // control. Keep it accessible without floating it over the kit or downloads.
    const planner = document.getElementById('kit-planner-body')
    let visible = new Set<Element>()
    const observer = new IntersectionObserver(entries => {
      visible = updateVisibleInquiryForms(visible, entries)
      setInlineChoices(visible.size ? slot : null)
    })
    observer.observe(form)
    if (planner) observer.observe(planner)
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    setTrafficType(analyticsTrafficTypeFromUrl(window.location.href))
    setPermission(readAnalyticsPermissionSafely(permissionStorage))
    setRuntimeReady(true)
  }, [])

  useEffect(() => {
    if (!runtimeReady || permission === 'accepted') return
    lastPageView = ''
    clearAttributionStorage()
  }, [runtimeReady, permission])

  const accept = useCallback(() => {
    setPermission(persistAnalyticsPermissionSafely(permissionStorage, 'accepted'))
  }, [])

  const reject = useCallback(() => {
    setPermission(persistAnalyticsPermissionSafely(permissionStorage, 'rejected'))
    clearAttributionStorage()
  }, [])

  const change = useCallback(() => {
    const clarity = (window as Window & {clarity?: (...args: unknown[]) => void}).clarity
    if (config.clarityProjectId && clarity) {
      clarity('consentv2', {ad_Storage: 'denied', analytics_Storage: 'denied'})
    }
    try {
      clearAnalyticsPermission(permissionStorage)
      setPermission('unknown')
      // The first-visit banner lives above the header. Keep form edits in place.
      if (homeChoices && !inlineChoices) window.scrollTo({top: 0, behavior: 'instant'})
    } catch {
      setPermission('rejected')
    }
    clearAttributionStorage()
    // A previously rejected visitor has no recorder to stop. Keep an inquiry
    // in React memory only. A pending or loaded recorder still requires reload.
    const keepInquiry = permission === 'rejected' && !clarity &&
      !document.getElementById('poxiol-clarity') && Boolean(document.querySelector('form[data-inquiry-form]'))
    if (config.clarityProjectId && !keepInquiry) window.location.reload()
  }, [config.clarityProjectId, homeChoices, inlineChoices, permission])

  const enabled = runtimeReady && permission === 'accepted' && config.enabled && Boolean(config.measurementId)
  const clarityEnabled = runtimeReady && permission === 'accepted' && Boolean(config.clarityProjectId)
  const tagConfig = buildAnalyticsTagConfig(config.debugMode, trafficType)
  const choices = <AnalyticsPreferences permission={permission} onAccept={accept} onReject={reject} onChange={change} />

  return (
    <>
      {inlineChoices ? createPortal(choices, inlineChoices)
        : permission !== 'unknown' && homeChoices ? createPortal(choices, homeChoices)
        : choices}
      {enabled ? (
        <>
          <Script
            id="poxiol-ga4"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.measurementId)}`}
            strategy="afterInteractive"
          />
          <Script id="poxiol-ga4-config" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              window.gtag = function(){window.dataLayer.push(arguments);};
              window.__poxiolAnalyticsEnabled = true;
              window.gtag('js', new Date());
              window.gtag('config', ${JSON.stringify(config.measurementId)}, {
                ...${JSON.stringify(tagConfig)},
                page_location: location.origin + location.pathname,
                page_referrer: document.referrer ? new URL(document.referrer).origin : ''
              });
            `}
          </Script>
          <AnalyticsRuntime />
        </>
      ) : null}
      {clarityEnabled ? (
        <Script id="poxiol-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              c[a]('consentv2', {ad_Storage:'denied', analytics_Storage:'granted'});
              t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, 'clarity', 'script', ${JSON.stringify(config.clarityProjectId)});
          `}
        </Script>
      ) : null}
    </>
  )
}
