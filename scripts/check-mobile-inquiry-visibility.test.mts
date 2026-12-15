import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {test} from 'node:test'

import {updateVisibleInquiryForms} from '../lib/mobile-inquiry-visibility.ts'

test('mobile inquiry visibility tracks every form that intersects the viewport', () => {
  const quoteForm = {id: 'quote-form'}
  const contactForm = {id: 'contact-form'}

  let visible = updateVisibleInquiryForms(new Set(), [
    {target: quoteForm, isIntersecting: true},
    {target: contactForm, isIntersecting: false},
  ])
  assert.deepEqual([...visible], [quoteForm])

  visible = updateVisibleInquiryForms(visible, [
    {target: contactForm, isIntersecting: true},
  ])
  assert.equal(visible.size, 2)

  visible = updateVisibleInquiryForms(visible, [
    {target: quoteForm, isIntersecting: false},
  ])
  assert.deepEqual([...visible], [contactForm])
})

test('mobile inquiry bar observes marked forms and fully leaves the interaction tree', async () => {
  const component = await readFile('components/MobileInquiryBar.tsx', 'utf8')
  assert.match(component, /usePathname/)
  assert.match(component, /const pathname = usePathname\(\)/)
  assert.match(component, /querySelectorAll<HTMLElement>\('\[data-inquiry-form\], \[data-mobile-inquiry-hero\]'\)/)
  assert.match(component, /new IntersectionObserver/)
  assert.match(component, /observer\.disconnect\(\)/)
  assert.match(component, /}, \[pathname\]\)/)
  assert.match(component, /if \(formInView\) return null/)
})

test('every live inquiry form opts into mobile-bar avoidance', async () => {
  for (const file of [
    'components/forms/ContactForm.tsx',
    'components/forms/GeneralInquiryForm.tsx',
    'components/forms/ProcurementContactForm.tsx',
  ]) {
    const source = await readFile(file, 'utf8')
    assert.match(source, /<form\b[^>]*data-inquiry-form/, `${file} must identify its live inquiry form`)
  }
})

test('live conversion forms keep consent choices available outside the keyboard and fixed layers', async () => {
  for (const file of ['GeneralInquiryForm', 'ProcurementContactForm']) {
    const form = await readFile(`components/forms/${file}.tsx`, 'utf8')
    assert.match(form, /<form\b[^>]*data-clarity-mask="true"/, 'Mask rendered references, filenames and confirmation content too')
    assert.match(form, /<PrivacyStatusLink[\s\S]*?<div data-inquiry-preferences/)
  }
  const provider = await readFile('components/analytics/AnalyticsProvider.tsx', 'utf8')
  const css = await readFile('app/globals.css', 'utf8')
  assert.match(provider, /createPortal\(choices, inlineChoices\)/)
  assert.match(provider, /observer\.disconnect\(\)/)
  assert.match(css, /\[data-inquiry-preferences\] \.poxiol-analytics-preferences \{\s*position: static/)
})

test('opened mobile menu uses a fully opaque surface', async () => {
  const menu = await readFile('components/MobileMenu.tsx', 'utf8')
  const openPanel = menu.match(/<div className="([^"]*top-20[^"]*)">/)?.[1]
  assert.ok(openPanel, 'mobile menu panel must remain identifiable')
  assert.match(openPanel, /bg-neutral-950(?:\s|$)/)
  assert.doesNotMatch(openPanel, /bg-neutral-950\/\d+/)
  assert.doesNotMatch(openPanel, /backdrop-blur/)
})

test('opening the mobile menu removes competing fixed layers', async () => {
  const [menu, preferences, globals] = await Promise.all([
    readFile('components/MobileMenu.tsx', 'utf8'),
    readFile('components/privacy/AnalyticsPreferences.tsx', 'utf8'),
    readFile('app/globals.css', 'utf8'),
  ])
  assert.match(menu, /poxiol-mobile-menu-open/)
  assert.match(preferences, /poxiol-analytics-preferences/)
  assert.match(globals, /body:has\(\.poxiol-mobile-menu-open\) \.poxiol-mobile-cta/)
  assert.match(globals, /body:has\(\.poxiol-mobile-menu-open\) \.poxiol-analytics-preferences/)
})

test('analytics preference panel yields the hero CTA space when no mobile inquiry bar is present', async () => {
  const globals = await readFile('app/globals.css', 'utf8')
  assert.match(globals, /body:not\(:has\(\.poxiol-mobile-cta\)\) \.poxiol-analytics-preferences/)
  assert.match(globals, /@media \(max-width:380px\)/)
})

test('home choices occupy document flow from first paint and return inline after a decision', async () => {
  const [css, provider, homepage] = await Promise.all([
    readFile('app/globals.css', 'utf8'),
    readFile('components/analytics/AnalyticsProvider.tsx', 'utf8'),
    readFile('components/home-optimization/HomepageOptimization.tsx', 'utf8'),
  ])
  assert.match(css, /body:has\(\[data-home-privacy\]\) > aside\.poxiol-analytics-preferences \{\s*position: static;/)
  assert.match(css, /body:has\(\[data-home-privacy\]\) > aside\.poxiol-analytics-preferences > p \{\s*display: block;/)
  assert.match(css, /\[data-home-privacy\] > button\.poxiol-analytics-preferences \{\s*position: static;/)
  assert.match(homepage, /<span data-home-privacy\s*\/>/)
  assert.match(provider, /querySelector<HTMLElement>\('\[data-home-privacy\]'\)/)
  assert.match(provider, /permission !== 'unknown' && homeChoices/)
  assert.match(provider, /createPortal\(choices, homeChoices\)/)
  assert.match(provider, /if \(homeChoices && !inlineChoices\) window\.scrollTo\(\{top: 0, behavior: 'instant'\}\)/)
})

test('the tablet menu also takes precedence over the fixed WhatsApp link', async () => {
  const css = await readFile('app/globals.css', 'utf8')
  assert.match(css, /@media \(max-width: 1023px\)[\s\S]*?body:has\(\.poxiol-mobile-menu-open\) a\.fixed\[aria-label="Chat with our team on WhatsApp"\][\s\S]*?display: none;/)
})

test('both home quick actions wait for the hero and the buyer links to clear the viewport', async () => {
  const [bar, home, css] = await Promise.all([
    readFile('components/MobileInquiryBar.tsx', 'utf8'),
    readFile('components/home-optimization/HomepageOptimization.tsx', 'utf8'),
    readFile('app/globals.css', 'utf8'),
  ])
  assert.match(home, /id="who-we-help"/)
  assert.match(home, /<InquiryLink[^>]*href=\{whatsappHref\}[^>]*>\s*WhatsApp/)
  assert.match(bar, /document.getElementById\('who-we-help'\)/)
  assert.match(bar, /targets\.push\(buyers\)/)
  assert.match(bar, /data-inquiry-ready=\{formInView === false/)
  assert.match(css, /body:has\(\[data-home-privacy\]\):not\(:has\(\.poxiol-mobile-cta\[data-inquiry-ready\]\)\) a\.fixed/)
  assert.match(css, /body:has\(\[data-home-privacy\]\) \.poxiol-mobile-cta:not\(\[data-inquiry-ready\]\)\s*\{\s*display: none;/)
})

test('the mobile inquiry bar also stays out of the Hero viewport', async () => {
  const [bar, homepage] = await Promise.all([
    readFile('components/MobileInquiryBar.tsx', 'utf8'),
    readFile('components/home-optimization/HomepageOptimization.tsx', 'utf8'),
  ])
  assert.match(bar, /data-mobile-inquiry-hero/)
  assert.match(homepage, /data-mobile-inquiry-hero/)
})
