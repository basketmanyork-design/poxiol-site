import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildBrief, initialPlan, rosterCsv, plannerMode} from '../lib/kit-planner.ts'
import {getRouteLastModified} from '../lib/sitemap-freshness.ts'

test('only known planner modes cross the URL boundary',()=>{
  for(const m of ['soccer','basketball','reorder','teamwear','training','label']) assert.equal(plannerMode(m),m)
  for(const m of ['soccer&phone','toString',null,'<script>']) assert.equal(plannerMode(m),null)
})
test('kit quantities count keepers separately, piece orders are explicit',()=>{
  const p={...initialPlan('soccer'),quantity:'24',keepers:'2',socks:'Custom',sizes:'Mixed youth and adult'}
  const item=buildBrief(p)!
  assert.equal(item.quantity,26);assert.equal(item.product,'Soccer Uniforms');assert.equal(item.unit,'sets')
  assert.match(item.summary,/24 outfield/);assert.match(item.summary,/2 goalkeeper/);assert.match(item.summary,/Custom/);assert.match(item.summary,/Mixed youth/)
  const piece=buildBrief({...p,kit:'Jersey only'})!
  assert.equal(piece.unit,'pieces');assert.doesNotMatch(piece.summary,/Custom/)
  assert.equal(rosterCsv(p).trim().split('\r\n').length,27)
  assert.equal(rosterCsv(p).split('\r\n').filter(x=>x.includes('Goalkeeper')).length,2)
})
test('reversible shorts are independent and hidden choices do not leak',()=>{
  const p={...initialPlan('basketball'),quantity:'30',jersey:'Reversible',shorts:'Reversible',mark:'Both sides'}
  assert.match(buildBrief(p)!.summary,/Reversible shorts/)
  assert.match(buildBrief(p)!.summary,/Both sides/)
  assert.doesNotMatch(buildBrief({...p,jersey:'Single layer',shorts:'No shorts'})!.summary,/Both sides|Reversible/)
  assert.equal(buildBrief({...p,shorts:'No shorts'})!.unit,'pieces')
})
test('labels, fabric review, training and repeat orders remain distinct',()=>{
  for (const m of ['label','teamwear','training','reorder'] as const) {
    const p={...initialPlan(m),quantity:'7',labels:['Size label','Hang tag'],fabric:'Mesh'}
    const brief=buildBrief(p)!
    assert.equal(brief.quantity,7)
    assert.match(brief.summary,/Mesh/)
    if(m==='label')assert.match(brief.summary,/Size label, Hang tag/)
    if(m==='training')assert.equal(brief.product,'Training Sets')
    if(m==='reorder')assert.match(brief.summary,/previous design/i)
  }
})
test('malformed or unbounded numbers cannot create a request or a large file',()=>{
  for(const n of ['','2.5','1e3','-1','+2','0','1 2','1000001'])assert.equal(buildBrief({...initialPlan('soccer'),quantity:n}),null)
  const p={...initialPlan('soccer'),quantity:'1000000',keepers:'1'}
  assert.equal(buildBrief(p),null)
  assert.equal(rosterCsv({...p,keepers:'0'}),'')
  assert.equal(buildBrief({...p,quantity:'2',keepers:'-2'}),null)
})
test('quote page offers an optional planner alongside the established quote form',()=>{
  const page=readFileSync('app/get-quote/page.tsx','utf8')
  assert.match(page,/<KitPlanner/);assert.match(page,/factory_quote_form/)
})
test('only changed routes receive a new sitemap date, later CMS wins',()=>{
  for(const route of ['/get-quote/','/solutions/','/contact/','/products/basketball-uniforms/','/products/soccer-jerseys/','/products/training-wear/','/private-label-teamwear/','/quality-control-process/','/free-mockup/'])assert.equal(getRouteLastModified(route).toISOString().slice(0,10),'2026-12-15',route)
  assert.equal(getRouteLastModified('/get-quote/',new Date('2027-01-02')).getTime(), Date.parse('2027-01-02'))
  assert.equal(getRouteLastModified('/about/').toISOString().slice(0,10),'2026-12-13')
})
