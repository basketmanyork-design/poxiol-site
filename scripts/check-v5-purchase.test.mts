import test from 'node:test'
import assert from 'node:assert/strict'
import {initialPlan, buildBrief, matchBreakdown, compareRows, rosterCsv, sampleSheet, sampleOptions, sampleRequest} from '../lib/kit-planner.ts'
import {quoteBrief, planBrief} from '../lib/procurement-inquiry.ts'
const base={...initialPlan('soccer'),quantity:'12',kit:'Home and away'}
test('12-player case keeps roster, quote unit and garment counts distinct',()=>{
  const bill=matchBreakdown(base)!
  assert.deepEqual(bill.map(r=>r.total),[24,12,24])
  assert.equal(buildBrief(base)!.quantity,12)
  assert.match(sampleSheet(base),/Shirts: 24/)
  assert.match(buildBrief(base)!.summary,/Socks \(pairs\): 24/)
  assert.equal(rosterCsv(base).trim().split('\n').length,13)
  assert.ok(quoteBrief(buildBrief(base)))
})
test('outfield count, goalkeepers, sizes, styles and sock pairs are independent',()=>{
 for(const count of [1,9,19])for(const keepers of [0,1,4])for(const shared of [true,false])for(const n of [0,1,2])for(const keeper of ['Shirt only','One full kit','Two full kits']){
  const p={...base,quantity:String(count),keepers:String(keepers),shortStyle:shared?'Shared':'Separate',sockPairs:String(n),keeperKit:keeper,groups:[{quantity:'3',keepers:'1',sizes:'Youth'}]}
  const k=keepers+1,m=count+3,full=keeper==='Two full kits'?2:keeper==='One full kit'?1:0
  assert.deepEqual(matchBreakdown(p)!.map(r=>r.total),[2*m+k*Math.max(1,full),m*(shared?1:2)+k*full,m*n+k*full])
  assert.equal(buildBrief(p)!.quantity,m+k)
  assert.equal(rosterCsv(p).trim().split('\n').length,m+k+1)
 }
})
test('unused selections stay out of the comparison, and invalid figures stay out of transfers',()=>{
 assert.deepEqual(compareRows(base,{...base,keeperKit:'Two full kits'}),[])
 assert.equal(matchBreakdown({...base,quantity:'0'}),null)
 assert.equal(matchBreakdown({...base,quantity:'999999',keepers:'2'}),null)
 assert.equal(buildBrief({...base,sockPairs:'3'}),null)
 assert.doesNotMatch(rosterCsv({...base,sockPairs:'0'}),/Sock size/)
 assert.match(JSON.stringify(compareRows(base,{...base,shortStyle:'Separate'})),/Shorts/)
 assert.doesNotMatch(buildBrief({...base,kit:'Jersey only'})!.summary,/Shorts:|Socks/)
})
test('one selected sample and planned bulk stay separate, all six modes',()=>{
 for(const mode of ['soccer','basketball','training','teamwear','label','reorder'] as const){
   const p={...initialPlan(mode),quantity:'61',fabric:'Mesh',checks:['Size and fit']}
   for(const item of sampleOptions(p)){
    const sample=quoteBrief(sampleRequest(p,item))!
    assert.equal(sample.quantity,1);assert.equal(sample.unit,'pieces')
    assert.match(sample.summary,/61/);assert.match(sample.summary,/Mesh/);assert.match(sample.summary,/Size and fit/)
    assert.equal(sampleRequest(p,'unknown'),null)
    const blank={products:[{product:'',quantity:'',unit:'sets' as const}],additionalDetails:'Existing'}
    const applied=planBrief(blank,sample,null)!
    assert.equal(applied.products[0].quantity,'1')
    assert.match(applied.additionalDetails,/^Existing/)
    assert.ok(planBrief(applied,sample,null)?.confirm)
   }
 }
})
test('only valid configured items can be chosen and no stale quote instructions',()=>{
 assert.equal(sampleRequest({...base,quantity:''},'Home shirt'),null)
 assert.equal(sampleRequest(base,'Goalkeeper shirt'),null)
 assert.match(sampleRequest({...base,keepers:'2'},'Goalkeeper shirt')!.summary,/14 sets/)
 assert.doesNotMatch(sampleRequest(base,'Home shirt')!.summary,/Quote scope/)
 assert.doesNotMatch(sampleOptions({...base,kit:'Jersey only'}).join(','),/shorts/i)
 const doubled={...base,keepers:'2',shortStyle:'Separate',keeperKit:'Two full kits'}
 assert.match(sampleRequest(doubled,'Away goalkeeper shorts')!.summary,/1 piece · Away goalkeeper shorts/)
 assert.equal(sampleRequest(doubled,'Goalkeeper shirt'),null)
 assert.equal(sampleRequest({...doubled,keeperKit:'Shirt only'},'Goalkeeper shorts'),null)
 assert.match(sampleRequest(doubled,'Home shorts')!.summary,/1 piece · Home shorts/)
})
