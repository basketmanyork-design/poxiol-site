import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {join} from 'node:path'

const {parse}=createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
const root=process.env.POXIOL_BUYER_EXPORT || 'out'
const site='https://www.poxiol.com'
const soccer='/products/soccer-jerseys/'
const basket='/products/basketball-uniforms/'
const wholesale='/resources/custom-soccer-kits-wholesale-guide/'
const oem='/oem-soccer-apparel-manufacturer/'
const label='/private-label-teamwear/'
const load=path=>parse(readFileSync(join(root,path,'index.html'),'utf8'))
const checks=[
  [soccer, /shared garments/i,wholesale+'#buyer-evidence'],
  [wholesale, /24 shirts/i,soccer+'#order-planning'],
  [oem, /revision/i,label+'#buyer-evidence'],
  [basket, /same jersey turned inside out/i,'/guides/basketball-uniform-size-guide/'],
  [label, /two neighbouring sizes/i,'/resources/private-label-teamwear-launch-checklist/'],
]
for(const [path,term,target] of checks){
  test('Buyer evidence, intent and reachable next step '+path,()=>{
    const doc=load(path)
    assert.equal(doc.querySelectorAll('h1').length,1)
    assert.equal(doc.querySelector('link[rel="canonical"]').getAttribute('href'),site+path)
    assert.equal(doc.querySelectorAll('#buyer-evidence').length,1)
    const section=doc.querySelector('#buyer-evidence')
    assert.equal(section.getAttribute('aria-labelledby'),'buyer-evidence-title')
    assert.equal(section.querySelectorAll('#buyer-evidence-title').length,1)
    assert.match(section.text,term)
    const checks = {
      [soccer]: /youth and adult sizes share one order/i,
      [basket]: /revised sample costs extra/i,
      [wholesale]: /import charges excluded/i,
      [oem]: /minimum by design and colour/i,
      ['/private-label-teamwear/']: /once per order or on every piece/i,
    }
    assert.match(section.text, checks[path])
    assert.ok(section.querySelector('a[href="'+target+'"]'))
    assert.doesNotMatch(section.text,/\$\s*\d|\b\d+\s*(?:days?|weeks?)\b|\bguaranteed\b/i)
    for(const link of section.querySelectorAll('a[href]')){
      const url=new URL(link.getAttribute('href'),site+path)
      assert.equal(url.origin,site)
      const dest=load(url.pathname)
      if(url.hash)assert.equal(dest.querySelectorAll(url.hash).length,1,url.href)
    }
    if(path===basket){
      assert.match(section.text,/one finished sample/i)
      assert.match(section.text,/cannot confirm a reversible build/i)
      assert.equal(section.querySelectorAll('img').length,2)
      for(const stage of ['number','waistband']){
        const anchor='#basketball-sample-'+stage
        const thumb=section.querySelector('a[href="'+anchor+'"] img')
        assert.ok(thumb)
        assert.equal(thumb.getAttribute('src'),doc.querySelector(anchor+' img').getAttribute('src'))
      }
    }else assert.equal(section.querySelectorAll('img').length,0)
    if(path===wholesale||path===oem){
      const desc=doc.querySelector('meta[name="description"]').getAttribute('content')
      assert.ok(desc.length<=160)
      assert.equal(doc.querySelector('meta[property="og:description"]').getAttribute('content'),desc)
      if(path===oem)assert.match(desc,/OEM manufacturer/i)
      if(path===wholesale){
        assert.match(desc,/worked example/i)
        for(const word of ['12 pairs of shorts','24 pairs of socks','12 outfield players'])assert.ok(section.text.includes(word))
        const article=doc.querySelectorAll('script[type="application/ld+json"]').flatMap(n=>JSON.parse(n.innerHTML)).find(n=>n['@type']==='Article')
        assert.equal(article.description,desc)
        assert.equal(article.dateModified,'2026-12-15T00:00:00.000Z')
      }
    }
  })
}
test('Other routes stay independent of this exercise',()=>{
  for(const path of ['/products/training-wear/','/solutions/','/oem-basketball-apparel-manufacturer/','/resources/custom-basketball-uniform-manufacturer-guide/']){
    assert.equal(load(path).querySelectorAll('#buyer-evidence').length,0,path)
  }
})
