import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import type {CmsArticle} from '../lib/cms/types.ts'
import {applyBuyerGuide} from '../lib/cms/buyer-guides.ts'
import {getRouteLastModified} from '../lib/sitemap-freshness.ts'
const {parse} = createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
const checks = [
  ["guides/basketball-uniform-size-guide","How to measure a jersey","/products/basketball-uniforms/"],
  ["guides/sublimation-printing-guide","What does sublimation do?","/resources/sports-uniform-fabric-guide/"],
  ["resources/private-label-teamwear-launch-checklist","Start with a SKU list","/private-label-teamwear/#label-options"],
  ["resources/sports-uniform-fabric-guide","Choose the fabric by garment","/products/training-wear/"],
]
test('unpublished, unrelated and edited CMS documents remain authoritative',()=>{
  assert.equal(applyBuyerGuide(null),null)
  for(const [route] of checks){
    const [type,slug]=route.split('/')
    const doc={slug,articleType:type.slice(0,-1),updatedAt:'2026-12-14',title:'Editorial update',bodyBlocks:[{_type:'block',_key:'1',children:[{text:'Updated in CMS'}]}]} as CmsArticle
    assert.equal(applyBuyerGuide(doc),doc)
    const empty={...doc,bodyBlocks:[]}
    assert.equal(applyBuyerGuide(empty),empty)
  }
})
if(process.argv.includes('--output'))for(const [route,heading,href] of checks){
  test('specific sourcing guide, linked and consistent across metadata and HTML: '+route,()=>{
    const doc=parse(readFileSync('out/'+route+'/index.html','utf8'))
    const visible=doc.querySelector('article')
    const text=visible.text
    assert.ok(text.includes(heading))
    assert.doesNotMatch(text,/a comprehensive guide for B2B|Typical timeline: Mockup|at no additional cost/)
    assert.ok(doc.querySelector('a[href="'+href+'"]'))
    assert.equal(doc.querySelectorAll('h1').length,1)
    assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'),'https://www.poxiol.com/'+route+'/')
    const list=doc.querySelectorAll('script[type="application/ld+json"]').flatMap((n:{innerHTML:string})=>JSON.parse(n.innerHTML))
    const article=list.find((n:Record<string,string>)=>n['@type']==='Article')
    const faq=list.find((n:Record<string,string>)=>n['@type']==='FAQPage')
    assert.equal(article.description,doc.querySelector('meta[name="description"]').getAttribute('content'))
    assert.equal(article.description,doc.querySelector('meta[property="og:description"]').getAttribute('content'))
    assert.equal(article.dateModified,'2026-12-13T00:00:00.000Z')
    assert.equal(getRouteLastModified('/'+route+'/').toISOString(),article.dateModified)
    assert.equal(faq.mainEntity.length,2)
    for(const item of faq.mainEntity){
      assert.ok(text.includes(item.name))
      assert.ok(text.includes(item.acceptedAnswer.text))
    }
  })
}
