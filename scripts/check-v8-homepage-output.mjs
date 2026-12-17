import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const html=readFileSync('out/index.html','utf8')
const heroVideo=readFileSync('components/home-optimization/HeroBackgroundVideo.tsx','utf8')
const heroCss=readFileSync('components/home-optimization/HomepageOptimization.module.css','utf8')
const text=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&#x27;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ')
assert.equal((html.match(/<h1\b/gi)||[]).length,1)
assert.match(text,/Custom Teamwear for Teams, Clubs & Brands/)
assert.match(text,/Teams, schools, clubs, brands and resellers welcome/)
assert.match(html,/<video[^>]+poster="\/images\/poxiol-teamwear-range-banner-2x1\.webp"/i)
assert.doesNotMatch(html,/<video[^>]+controls/i)
assert.match(heroVideo,/autoPlay=\{playing\} muted loop playsInline preload="none"/)
assert.match(heroVideo,/website-optimization\/poxiol-hero-22s-720p\.mp4/)
assert.match(heroVideo,/prefers-reduced-motion: reduce/)
assert.match(heroVideo,/connection\?\.saveData/)
assert.match(heroCss,/\.heroVideo\{position:absolute;inset:0;[^}]+object-fit:cover/)
assert.match(heroCss,/\.heroShade\{position:absolute;inset:0;[^}]+linear-gradient/)
const ids=['home-hero-title','who-we-help','product-discovery','sample','customization-details','free-mockup','production-delivery','faq','contact']
const positions=ids.map(id=>html.indexOf(`id="${id}"`))
assert.ok(positions.every(position=>position>=0),'Nine confirmed homepage modules must be present')
assert.deepEqual([...positions].sort((a,b)=>a-b),positions,'Nine homepage modules must retain V6 order')
for(const [name,path] of [['soccer','/products/soccer-jerseys/'],['basketball','/products/basketball-uniforms/'],['baseball','/custom-baseball-softball-uniforms/'],['training','/products/training-wear/'],['running-track','/products/running-track-uniforms/'],['warm-up','/products/training-wear/?product=Warm-Up+Wear']]){
  assert.match(html,new RegExp(`website-optimization/${name}-800\\.webp`))
  assert.ok(html.includes('href="' + path + '"'), name + ' must retain the exact purchase intent')
}
assert.match(text,/For Teams, Schools & Clubs/)
assert.match(text,/For Brands & Resellers/)
assert.match(text,/Delivery Postal Code/)
assert.match(text,/My delivery area does not use postal codes/)
assert.match(html,/"@type":"Organization"/)
assert.doesNotMatch(html,/"@type":"FAQPage"/)
const body=html.split('<main')[1].split('<footer')[0]
const hero=body.split('id="who-we-help"')[0].split('data-mobile-inquiry-hero').pop()
assert.match(hero,/>Request a Quote<\/a>/)
assert.match(hero,/>Plan My Kit<\/a>/)
assert.match(hero,/>Ask a Question<\/a>/)
assert.doesNotMatch(hero,/>Get a Free Mockup<\/a>/)
assert.match(heroVideo,/desktop\.matches/)
assert.match(heroVideo,/Pause background video/)
assert.match(heroVideo,/Play background video/)
assert.match(body,/id="sample"[\s\S]*POXIOL-RP-001_Fabric.webp[\s\S]*POXIOL-RP-001_Collar.webp/)
assert.doesNotMatch(body,/POXIOL-RP-001_Number.webp/)
for(const [route,anchor,count] of [['free-mockup','free-mockup-form',2],['sample-order','sample-request-form',1],['get-quote','quote-form',1],['contact','contact-form',2]]) {
  assert.equal(body.split('href="/'+route+'/?source=%2F#'+anchor+'"').length-1,count,route+' attribution')
}
const buyers = body.split('id="who-we-help"')[1].split('id="product-discovery"')[0]
for (const planner of ['soccer','label']) {
  assert.equal(buyers.split('href="/get-quote/?source=%2F&amp;planner='+planner+'#kit-planner"').length-1,1,planner+' planning shortcut')
}
assert.equal((buyers.match(/href="\/\?buyerRole=[^"]+#contact"/g)||[]).length,2)
assert.match(body.split('id="delivery-group"')[1].split('id="delivery-date"')[0],/href="\/contact\/\?source=%2F#contact-form" target="_blank" rel="noopener noreferrer"/)
console.log('POXIOL homepage V6 order, assets, product selection and inquiry checks passed.')
