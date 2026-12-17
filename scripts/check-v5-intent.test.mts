// Run with Node's type stripping and --output after exporting the site.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {test} from 'node:test'
import {pseoPages} from '../lib/pseo.ts'
import {getRouteLastModified} from '../lib/sitemap-freshness.ts'
const {parse}=createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
const cases:Record<string,[RegExp,RegExp,string]>={
  'basketball-positions-explained':[/point guard/i,/14 on both playing sides/i,'/products/basketball-uniforms/#buyer-evidence'],
  'what-the-a-and-c-mean-on-a-jersey':[/alternate captain/i,/2 C marks and 4 A marks across 6 jerseys/,'/customization/logo-name-number/'],
  'volleyball-positions-explained':[/libero/i,/Add 2 for a total of 14/,'/custom-volleyball-uniforms-for-schools/'],
  'football-positions-explained':[/special teams/i,/player needs 2 jerseys/,'/blog/custom-team-uniform-roster-checklist/'],
  'custom-soccer-uniforms-for-academies':[/youth soccer uniform/i,/24 kits in total, including 2 goalkeeper kits/,'/products/soccer-jerseys/#order-planning'],
  'oem-basketball-apparel-manufacturer':[/reversible basketball uniforms/i,/40 garments.*60 garments/,'/products/basketball-uniforms/#buyer-evidence']
}
const base='https://www.poxiol.com'
const out=process.env.POXIOL_OUTPUT_DIR||'out'
const rendered=(slug:string)=>parse(readFileSync(resolve(out,slug,'index.html'),'utf8'))
test('Order examples only on the six reviewed pages',()=>{
  assert.deepEqual(pseoPages.filter(x=>x.buyerGuide?.orderExample).map(x=>x.slug).sort(),Object.keys(cases).sort())
})
for(const [slug,[keyword,example,route]] of Object.entries(cases)){
  const page=pseoPages.find(p=>p.slug===slug)!
  test('Specific search answer and buying example for '+slug,()=>{
    const g=page.buyerGuide!
    assert.ok(page.title.length<=60 && page.metaDescription && page.metaDescription.length<=155)
    assert.match(page.metaDescription,keyword)
    assert.equal(g.orderExample?.rows.length,3)
    const text=g.orderExample!.rows.map(x=>x.value).join(' ')
    assert.match(text,example)
    assert.doesNotMatch(text,/\$|\b(?:minimum order|production time|rush delivery|guarantee|customer|case study)\b/i)
    assert.ok(g.links.some(a=>a.href===route))
    assert.equal(new Set(g.links.map(a=>a.href)).size,g.links.length)
    assert.equal(getRouteLastModified('/'+slug+'/').toISOString().slice(0,10),/positions-explained|what-the-a-and-c/.test(slug) ? '2026-12-17' : '2026-12-15')
    const later=new Date('2027-01-01')
    assert.deepEqual(getRouteLastModified('/'+slug+'/',later),later)
  })
  if(process.argv.includes('--output'))test('Rendered example, metadata and destination for '+slug,()=>{
    const doc=rendered(slug)
    assert.equal(doc.querySelectorAll('#order-example').length,1)
    assert.equal(doc.querySelectorAll('#order-example dd').length,3)
    assert.equal(doc.querySelector('#order-example-heading').text,page.buyerGuide!.orderExample!.heading)
    assert.equal(doc.querySelectorAll('h1').length,1)
    assert.equal(doc.querySelector('h1').text,page.h1)
    assert.equal(doc.querySelector('title').text,page.title)
    assert.equal(doc.querySelector('meta[name="description"]').getAttribute('content'),page.metaDescription)
    assert.equal(doc.querySelector('meta[property="og:description"]').getAttribute('content'),page.metaDescription)
    assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'),base+'/'+slug+'/')
    const a=doc.querySelectorAll('a').find((item:{getAttribute:(name:string)=>string})=>item.getAttribute('href')===route)
    assert.ok(a,'Next step should be visible and crawlable')
    const target=new URL(route,base)
    const html=rendered(target.pathname.slice(1))
    if(target.hash)assert.ok(html.querySelector(target.hash),'Missing order anchor '+route)
    const map=readFileSync(resolve(out,'sitemap.xml'),'utf8')
    const row=map.split('<url>').find(v=>v.includes('<loc>'+base+'/'+slug+'/</loc>'))
    const date = /positions-explained|what-the-a-and-c/.test(slug) ? '2026-12-17' : '2026-12-15'
    assert.ok(row?.includes('<lastmod>'+date+'T00:00:00.000Z</lastmod>'))
  })
}
