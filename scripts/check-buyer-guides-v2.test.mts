// The browser and crawlers should reach the same answers and the same quote.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {pseoPages} from '../lib/pseo.ts'
import {getRouteLastModified} from '../lib/sitemap-freshness.ts'
const {parse}=createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
const routes = [
  ['oem-soccer-apparel-manufacturer','Soccer Uniforms',/neck label/i, '/private-label-teamwear/#label-options'],
  ['oem-basketball-apparel-manufacturer','Basketball Uniforms',/both sides/i, '/guides/reversible-vs-single-layer-basketball-uniforms/'],
  ['custom-soccer-uniforms-for-academies','Soccer Uniforms',/goalkeeper/i, '/blog/custom-team-uniform-roster-checklist/'],
  ['what-the-a-and-c-mean-on-a-jersey','',/alternate captain/i,'/customization/logo-name-number/'],
  ['basketball-positions-explained','',/point guard/i,'/guides/basketball-uniform-size-guide/'],
  ['volleyball-positions-explained','',/libero/i,'/custom-volleyball-uniforms-for-schools/'],
  ['football-positions-explained','',/special teams/i,'/blog/custom-team-uniform-roster-checklist/'],
] as const
const site='https://www.poxiol.com'
for(const [slug,product,term,related] of routes){
 test('Buyer question and scoped next step: '+slug,()=>{
   const page=pseoPages.find(p=>p.slug===slug)!
   assert.ok(page.buyerGuide,slug+' needs a decision guide')
   assert.match(page.intro+' '+page.content,term)
   assert.equal(page.buyerGuide.product??'',product)
   assert.equal(page.buyerGuide.steps.length,3)
   assert.ok(page.buyerGuide.links.some(l=>l.href===related))
   assert.ok(page.metaDescription && page.metaDescription.length<=160)
   assert.doesNotMatch(JSON.stringify(page),/tiered pricing|for all OEM orders|pro-level standards|eco-friendly|accepted industry standard|all-inclusive|guaranteed delivery/i)
   // Six order examples joined the previously revised soccer OEM guide on 15 December.
   assert.equal(getRouteLastModified('/'+slug+'/').toISOString().slice(0,10),/positions-explained|what-the-a-and-c/.test(slug) ? '2026-12-17' : '2026-12-15')
 })
 if(process.argv.includes('--output'))test('Visible answers, navigation and order context: '+slug,()=>{
   const doc=parse(readFileSync(resolve(process.env.POXIOL_OUTPUT_DIR||'out',slug,'index.html'),'utf8'))
   const page=pseoPages.find(p=>p.slug===slug)!
   const panel=doc.querySelector('[data-buyer-guide]')
   assert.ok(panel)
   assert.equal(panel.querySelectorAll('li').length,3)
   assert.equal(doc.querySelectorAll('h1').length,1)
   const anchors=doc.querySelectorAll('a[href]').map((x:{getAttribute:(name:string)=>string})=>new URL(x.getAttribute('href'),site))
   assert.ok(anchors.some((u:URL)=>u.href===site+related))
   const target=product?'/get-quote/':'/contact/'
   const cta=anchors.find((u:URL)=>u.pathname===target && u.searchParams.get('source')==='/'+slug+'/')
   assert.ok(cta,'no sourced action')
   const named=doc.querySelectorAll('a[href]').find((a:{text:string})=>a.text.trim()===page.buyerGuide!.action)
   assert.ok(named)
   assert.equal(new URL(named.getAttribute('href'),site).href,cta.href)
   assert.equal(cta.hash,product?'#quote-form':'#contact-form')
   assert.equal(cta.searchParams.get('product')??'',product)
   const structured=doc.querySelectorAll('script[type="application/ld+json"]').flatMap((s:{innerHTML:string})=>JSON.parse(s.innerHTML))
   const faq=structured.filter((s:Record<string,string>)=>s['@type']==='FAQPage')
   assert.equal(faq.length,1)
   for(const [i,item] of page.faqs.entries()){
     assert.equal(faq[0].mainEntity[i].name,item.question)
     assert.equal(faq[0].mainEntity[i].acceptedAnswer.text,item.answer)
     assert.ok(doc.querySelectorAll('h3').some((el:{text:string})=>el.text===item.question))
     assert.ok(doc.querySelectorAll('p').some((el:{text:string})=>el.text===item.answer))
   }
   assert.equal(faq[0].mainEntity.length,page.faqs.length)
   assert.doesNotMatch(doc.querySelector('main')!.text,/Continue to the Main Commercial Page/)
 })
}
test('No buyer-guide override leaks to the other pSEO pages',()=>{
 assert.deepEqual(pseoPages.filter(p=>p.buyerGuide).map(p=>p.slug).sort(),routes.map(([s])=>s).sort())
})
