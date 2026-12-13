// Read only the current static export. No HTTP, CMS or form requests.
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
const {parse} = createRequire(import.meta.url)('next/dist/compiled/node-html-parser')
const site = 'https://www.poxiol.com'
const root = path.resolve('out')
const read = file => fs.readFileSync(path.join(root,file),'utf8')
const issues = []
let localLinks = 0
const issue = (route,reason,detail='') => issues.push({route,reason,detail})
const redirects = new Map()
for(const row of read('_redirects').split(/\r?\n/)){
  const [source,target,status] = row.trim().split(/\s+/)
  if(!source.startsWith('/') || !/^30[1278]$/.test(status)) continue
  if(redirects.has(source)) issue(source,'duplicate redirect')
  redirects.set(source,target)
}
const urls = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const routes = new Set(urls.map(url=>new URL(url).pathname))
if(!urls.length || routes.size !== urls.length) issue('/sitemap.xml','empty or duplicate canonical paths')
const pages = new Map(), titles = new Map(), references = []
const ball = '/products/basketball-uniforms/', soccer = '/products/soccer-jerseys/'
const guide = '/guides/custom-basketball-uniform-cost-factors/', label = '/private-label-teamwear/'
const products = new Map([[ball,'Basketball Uniforms'],[soccer,'Soccer Uniforms'],[label,'Private Label Teamwear'],['/oem-odm/','OEM / ODM Teamwear'],[guide,'Basketball Uniforms']])
const clean = s => s.replace(/\s+/g,' ').trim()
const flatten = x => Array.isArray(x) ? x.flatMap(flatten) : x ? [x,...flatten(x['@graph'])] : []
for(const file of fs.readdirSync(root,{recursive:true})){
  if(path.basename(file) !== 'index.html') continue
  const route='/'+file.replaceAll('\\','/').slice(0,-10)
  const dom=parse(read(file)), all=selector=>dom.querySelectorAll(selector)
  const values=(selector,key)=>all(selector).map(el=>key ? el.getAttribute(key) : clean(el.text))
  const ids=values('[id]','id')
  const anchors=values('a[href]','href')
  const schemas=all('script[type="application/ld+json"]').flatMap(el=>{
    try{return flatten(JSON.parse(el.rawText))}catch{issue(route,'invalid JSON-LD');return []}
  })
  const robots=values('meta[name="robots"],meta[name="googlebot"]','content').join(' ')
  const canonical=values('link[rel="canonical"]','href')
  pages.set(route,{ids,robots,canonical})
  for(const href of anchors) references.push([route,href])
  for(const src of values('img[src]','src')) {
    if(src.startsWith('/') && !src.startsWith('//') && !fs.existsSync(path.join(root,decodeURIComponent(src.split('?')[0])))) issue(route,'missing image',src)
  }
  if(!routes.has(route)) continue
  for(const [selector,key] of [['h1'],['head > title'],['meta[name="description"]','content'],['meta[property="og:title"]','content'],['meta[property="og:description"]','content']]){
    const items=values(selector,key)
    if(items.length!==1 || !items[0]) issue(route,'missing/duplicate '+selector,items)
  }
  const title=values('head > title')[0]
  if(titles.has(title)) issue(route,'duplicate title',titles.get(title))
  titles.set(title,route)
  if(canonical.length!==1 || new URL(canonical[0],site).href!==site+route) issue(route,'canonical mismatch',canonical)
  if(/noindex|nosnippet/i.test(robots)) issue(route,'robots',robots)
  if(products.has(route)){
    const quote=anchors.some(href=>{
      const u=new URL(href,site+route)
      return u.origin===site && u.pathname==='/get-quote/' && u.hash==='#quote-form'
        && u.searchParams.get('source')===route && u.searchParams.get('product')===products.get(route)
    })
    if(!quote) issue(route,'no contextual quote',products.get(route))
    if(schemas.some(node=>node['@type']==='Product'))issue(route,'unapproved Product')
  }
  if(route===guide && (!anchors.includes('#quote-breakdown') || !dom.querySelector('#quote-breakdown')?.text.includes('What an Itemized Quotation Should Include'))) issue(route,'missing itemized section')
  if(route===label && (!ids.includes('label-options') || !anchors.some(h=>h.endsWith('#label-options'))))issue(route,'missing label options')
  if(route===ball || route===soccer){
    const faq=schemas.filter(node=>node['@type']==='FAQPage')
    const pairs=faq.flatMap(node=>node.mainEntity).map(q=>[clean(q.name),clean(q.acceptedAnswer.text)])
    const visible=all('details').filter(d=>d.querySelector('summary') && d.querySelector('p')).map(d=>[clean(d.querySelector('summary').text),clean(d.querySelector('p').text)])
    if(faq.length!==1 || pairs.some(([q,a])=>!visible.some(([v,t])=>v===q && t===a)))issue(route,'FAQ text/schema mismatch',pairs.filter(([q,a])=>!visible.some(([v,t])=>v===q&&t===a)).map(([q])=>q))
    if(route===ball && pairs.filter(([q])=>/names?.{0,25}numbers?|numbers?.{0,25}names?/i.test(q)).length!==1)issue(route,'duplicate or missing personalization FAQ')
  }
}
for(const url of urls){
  const route=new URL(url).pathname
  if(!pages.has(route)||!route.endsWith('/')||url!==site+route||redirects.has(route)||/^\/(?:admin|api|thank-you|quote-received|sample-request-received|404|preview)\//.test(route))issue(route,'invalid sitemap location',url)
}
for(const [source,target] of redirects){
  const destination=new URL(target,site)
  if(destination.origin===site && (redirects.has(destination.pathname)||!pages.has(destination.pathname)))issue(source,'redirect chain or missing target',target)
}
for(const [from,href] of references){
  const u=new URL(href,site+from)
  if(u.origin!==site)continue
  localLinks++
  const target=pages.get(u.pathname)
  if(!href.startsWith('#') && redirects.has(u.pathname)) issue(from,'link via redirect',href)
  else if(!target && (!path.extname(u.pathname) || !fs.existsSync(path.join(root,decodeURIComponent(u.pathname))))) issue(from,'missing page',href)
  else if(u.hash && target && target.ids.filter(id=>id===decodeURIComponent(u.hash.slice(1))).length!==1)issue(from,'missing or ambiguous fragment',href)
}
const missing=[...pages].filter(([route,p])=>!routes.has(route)&&!redirects.has(route)&&!/noindex/.test(p.robots)).map(([route])=>route)
console.log(JSON.stringify({sitemap:urls.length,unique:routes.size,pages:pages.size,links:references.length,localLinks,redirects:redirects.size,nonSitemap:missing,issues},null,2))
if(issues.length) {
  console.error('Open the reported route in out/ and follow the listed link or inspect its HTML. Rebuild after fixing the source, then rerun npm run check:discovery.')
  process.exitCode=1
} else console.log('All discovery and link checks passed.')
