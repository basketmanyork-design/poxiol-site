import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
import {test} from 'node:test'

const {parse} = createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
const root = process.env.POXIOL_BUYER_EXPORT || 'out'
const site = 'https://www.poxiol.com'
const dom = route => parse(fs.readFileSync(path.join(root, route, 'index.html'), 'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ''))
const cases = [
  ['/products/soccer-jerseys/', 'Soccer Uniforms', ['soccer','reorder'], [/wholesale soccer kits/i, /goalkeeper/i, /mid-season/i]],
  ['/products/basketball-uniforms/', 'Basketball Uniforms', ['basketball'], [/youth league/i, /reversible/i, /shorts/i]],
  ['/products/training-wear/', 'Training Sets', ['training'], [/warm-up/i, /jacket/i, /pants/i]],
  ['/private-label-teamwear/', 'Private Label Teamwear', ['label'], [/soccer jersey/i, /size label/i, /barcode/i]],
  ['/solutions/', 'Teamwear Solutions', ['teamwear'], [/retailer/i, /multi-sport/i, /stock/i]],
]
for (const [route, product, modes, terms] of cases) {
  test(route + ' offers a specific project path with an intact direct quote option', () => {
    const page = dom(route)
    assert.equal(page.querySelectorAll('#order-planning').length, 1, 'Missing buyer planning section')
    const section = page.querySelector('#order-planning')
    assert.equal(section.querySelectorAll('h2').length,1)
    for (const term of terms) assert.match(section.text,term)
    const links = [...section.querySelectorAll('a[href]')].filter(el=>el.getAttribute('href').startsWith('/get-quote/'))
    assert.equal(links.length,modes.length)
    assert.ok(page.querySelectorAll('a[href]').some(el=>{
      const u = new URL(el.getAttribute('href'),site)
      return u.pathname === '/get-quote/' && u.hash === '#quote-form' && u.searchParams.get('source') === route && !u.searchParams.has('planner')
    }), 'The direct quote must remain available')
    for (const [index,link] of links.entries()) {
      const url = new URL(link.getAttribute('href'),site)
      assert.equal(url.hash, '#kit-planner')
      assert.equal(link.getAttribute('rel'), 'nofollow')
      const q = url.searchParams
      assert.equal(q.get('planner'),modes[index])
      assert.equal(q.get('source'),route)
      assert.equal(q.get('product'),product)
      const sport = route.includes('basketball') ? 'Basketball' : route.includes('soccer') ? 'Soccer' : null
      assert.equal(q.get('sport'),sport)
      assert.deepEqual([...q.keys()].sort(),(sport ? ['planner','product','source','sport'] : ['planner','product','source']))
    }
    if(route.includes('basketball')) {
      for(const stage of ['number','waistband']){
        const target='basketball-sample-'+stage
        assert.ok(section.querySelector('a[href="#'+target+'"]'))
        assert.equal(page.querySelectorAll('#'+target).length,1)
      }
      assert.match(section.text,/one finished sample/i)
    } else {
      assert.doesNotMatch(page.outerHTML,/POXIOL-RP-001/)
    }
  })
}
test('Sample review explains evidence without implying QC results',()=>{
  const page=dom('/quality-control-process/')
  const review=page.querySelector('#sample-review')
  assert.ok(review)
  for(const term of [/measurement/i,/artwork/i,/carton/i,/sample/i,/tolerance/i]) assert.match(review.text,term)
  assert.doesNotMatch(page.outerHTML,/POXIOL-RP-001/)
  assert.equal(page.querySelectorAll('h1').length,1)
})
test('Planner destination and route isolation',()=>{
  assert.equal(dom('/get-quote/').querySelectorAll('#kit-planner').length,1)
  for(const route of ['/products/hoodies-jackets/', '/custom-baseball-softball-uniforms/', '/club-teamwear-program/', '/factory/', '/manufacturing/']) {
    const page=dom(route)
    assert.equal(page.querySelectorAll('#order-planning, #sample-review').length,0,route)
    assert.doesNotMatch(page.outerHTML,/planner=/)
  }
})
