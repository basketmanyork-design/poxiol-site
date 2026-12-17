import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {test} from 'node:test'

// Catches a mobile CTA that resets the page, changes inquiry intent, loses its
// actual form target, or replaces the established WhatsApp route.
const cases = [
  {route: '/get-quote/', href: '#quote-form', label: 'Get Quote'},
  {route: '/free-mockup/', href: '#free-mockup-form', label: 'Free Mockup'},
  {route: '/sample-order/', href: '#sample-request-form', label: 'Request Sample'},
  {route: '/contact/', href: '#contact-form', label: 'Inquiry Form'},
  {route: '/', href: '#contact', label: 'Start Your Project'},
  {route: '/about/', href: '/get-quote/#quote-form', label: 'Get Quote'},
  {route: '/products/basketball-uniforms/', href: '/get-quote/#quote-form', label: 'Get Quote'},
]

for (const [route, product, contact] of [
  ['/oem-baseball-apparel-manufacturer/','Baseball Uniforms'],
  ['/oem-volleyball-apparel-manufacturer/','Volleyball Uniforms'],
  ['/soccer-teamwear-supplier-usa/','Soccer Uniforms'],
  ['/soccer-teamwear-supplier-uk/','Soccer Uniforms'],
  ['/soccer-jersey-supplier-australia/','Soccer Uniforms'],
  ['/projects/distributor-bulk-teamwear-program/','Teamwear Package'],
  ['/customization/logo-name-number/','Name and Number Printing',true],
  ['/certificates-testing/','Teamwear testing documents',true],
  ['/resources/custom-soccer-kits-wholesale-guide/','Soccer Uniforms'],
  ['/guides/custom-basketball-uniform-cost-factors/','Basketball Uniforms'],
]) {
  test(route + ' pre-renders a consistent primary action and both WhatsApp references', async () => {
    const origin = 'https://www.poxiol.com'
    const html = (await readFile(path.join('out',route.slice(1),'index.html'),'utf8'))
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
    const links = [...html.matchAll(/<a\b([^>]+)>([\s\S]*?)<\/a>/g)].map(([,attrs,body])=>({
      attrs,
      label:body.replace(/<[^>]*>/g,'').trim(),
      url:new URL((attrs.match(/href="([^"]+)"/)?.[1] || '').replace(/&amp;/g,'&'),origin),
    }))
    const sticky = links.filter(link=>link.attrs.includes('data-analytics-location="sticky_mobile"'))
    assert.equal(sticky.length,2)
    const [wa, action] = sticky
    assert.equal(action.label,contact ? 'Inquiry Form' : 'Get Quote')
    assert.equal(action.url.pathname,contact ? '/contact/' : '/get-quote/')
    assert.equal(action.url.hash,contact ? '#contact-form' : '#quote-form')
    assert.equal(action.url.searchParams.get('product'),product)
    assert.equal(action.url.searchParams.get('source'),route)
    if (route==='/resources/custom-soccer-kits-wholesale-guide/') {
      const example=links.find(link=>link.label.includes('Edit this 12-player example'))?.url
      assert.equal(example?.pathname,'/get-quote/')
      assert.equal(example.hash,'#kit-planner')
      assert.deepEqual(Object.fromEntries(example.searchParams),{
        planner:'soccer',example:'two-kits',product,sport:'Soccer',source:route,
      })
    }
    assert.ok(links.some(link=>link!==action && link.url.href===action.url.href && !link.attrs.includes('data-analytics-location="footer"')))
    const desktop = links.find(link=>link.attrs.includes('aria-label="Chat with our team on WhatsApp"'))
    assert.equal(wa.url.href,desktop?.url.href)
    assert.equal(wa.url.origin+wa.url.pathname,'https://wa.me/8613055646888')
    const message = wa.url.searchParams.get('text')
    assert.ok(message.includes(product) && message.includes(origin+route))
    assert.ok(message.includes(contact ? 'a question' : 'a quote'))
  })
}

for (const expected of cases) {
  test(`${expected.route} mobile action opens the matching form without a detour`, async () => {
    const html = (await readFile(path.join('out', expected.route.slice(1), 'index.html'), 'utf8'))
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    const bar = html.match(/<div\b[^>]*class="[^"]*fixed[^"]*bottom-0[^"]*md:hidden[^"]*"[^>]*>[\s\S]*?<\/div>/i)?.[0]
    assert.ok(bar, 'Keep the existing mobile bottom bar')
    const links = [...bar.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
      .map(match => ({href: match[1], text: match[2].replace(/<[^>]*>/g, '').trim()}))
    assert.equal(links.length, 2, 'Keep two clear choices, not more competing buttons')
    assert.ok(links[0].href.startsWith('https://wa.me/8613055646888?'), 'Preserve the confirmed WhatsApp account')
    assert.equal(links[0].text, 'WhatsApp')
    if (expected.route === '/products/basketball-uniforms/') {
      const contextual = new URL(links[1].href.replace(/&amp;/g,'&'),'https://www.poxiol.com')
      assert.equal(contextual.pathname,'/get-quote/')
      assert.equal(contextual.hash,'#quote-form')
      assert.equal(contextual.searchParams.get('sport'),'Basketball')
      assert.equal(contextual.searchParams.get('source'),expected.route)
      assert.equal(links[1].text,expected.label)
    } else {
      assert.deepEqual(links[1], {href: expected.href, text: expected.label})
    }
    const [destination, target] = expected.href.split('#')
    const targetHtml = destination
      ? await readFile(path.join('out', destination.slice(1), 'index.html'), 'utf8')
      : html
    assert.equal((targetHtml.match(new RegExp(`id="${target}"`, 'g')) || []).length, 1, 'Destination form anchor must exist exactly once')
  })
}
