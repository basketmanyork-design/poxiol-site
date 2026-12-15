import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import * as core from '../lib/analytics/core.ts'

const source=ts.transpileModule(readFileSync('lib/analytics/client.ts','utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
}).outputText
function setup(enabled=true) {
  const events=[],writes=[]
  const storage={getItem(){return null},setItem(key,value){writes.push([key,value])},removeItem(){}}
  const window={location:{pathname:'/get-quote/'},__poxiolAnalyticsEnabled:enabled,
    gtag:(_command,event,params)=>events.push({event,...params}),localStorage:storage,sessionStorage:storage}
  const c={}
  vm.runInNewContext(source,{window,exports:c,URL,require:dep=>{assert.equal(dep,'./core');return core}})
  return {events,writes,window,c}
}
const quote=core.createLeadEventContext('factory_quote_form','Get Quote Conversion')
test('planner fields are controlled even for malformed input',()=>{
  assert.deepEqual(core.sanitizeEventParams({planner_mode:'soccer',planner_item:'roster',quote_path:'planned',quote_plan:{}}),
    {planner_mode:'soccer',planner_item:'roster',quote_path:'planned'})
  for(const value of ['soccer plus','constructor','__proto__','x@y.com',29132,{},false,null]) {
    assert.deepEqual(core.sanitizeEventParams({planner_mode:value,planner_item:value,quote_path:value}),{})
  }
  assert.equal(core.normalizeFormOriginPage('/solutions/'),'/solutions/')
  assert.equal(core.normalizeAnalyticsEntryProduct('Teamwear Solutions'),'Teamwear Solutions')
})
for(const mode of ['soccer','training','basketball','teamwear','reorder','label']){
  test('single anonymous journey per scenario with confirmed quote: '+mode,()=>{
    const {events,writes,c}=setup()
    const input={product:'restricted',quantity:9182,summary:'private-note',file:'private-file'}
    const validated={...input},token={},details={quote_plan:token}
    for(let repeat=0;repeat<2;repeat++){
      c.trackPlanner('planner_open',mode)
      c.trackPlanner('planner_ready',mode)
      for(const kind of ['brief','roster','sample','comparison'])c.trackPlanner('planner_download',mode,kind)
      for(const action of ['teams','compare','sample','reorder'])c.trackPlanner('planner_action',mode,action)
      assert.equal(c.tagPlannerBrief(input,mode),input)
      c.transferPlannerTag(input,validated)
      if(!repeat)assert.equal(events.some(x=>x.event==='planner_apply'),false)
      c.recordAppliedPlan(validated,token)
      c.trackFormStart(quote,details)
      c.trackFormSubmit(quote,'private-id',details)
      c.trackLead(quote,'private-id',details)
    }
    assert.equal(events.length,14)
    assert.deepEqual(events.slice(-4).map(x=>x.event),['planner_apply','form_start','form_submit','generate_lead'])
    assert.ok(events.slice(-3).every(x=>x.quote_path==='planned'))
    assert.ok(events.every(x=>x.planner_mode===mode))
    assert.doesNotMatch(JSON.stringify(events),/restricted|9182|private-|quote_plan/)
    assert.equal(writes.length,0)
  })
}
test('late opt-in does not retrospectively attribute earlier plans',()=>{
  const {events,writes,window,c}=setup(false)
  const brief={},token={}
  c.tagPlannerBrief(brief,'soccer');c.trackPlanner('planner_ready','soccer')
  c.recordAppliedPlan(brief,token)
  assert.equal(events.length+writes.length,0)
  window.__poxiolAnalyticsEnabled=true
  c.trackFormStart(quote,{quote_plan:token})
  assert.equal(events[0].quote_path,'unknown')
  assert.equal(events[0].planner_mode,undefined)
  c.tagPlannerBrief(brief,'training');c.recordAppliedPlan(brief,token)
  c.trackFormSubmit(quote,'1',{quote_plan:token})
  assert.equal(events.at(-1).planner_mode,'training')
  c.clearAttributionStorage()
  c.trackPlanner('planner_download','training','roster')
  window.__poxiolAnalyticsEnabled=true
  c.trackLead(quote,'1',{quote_plan:token})
  assert.equal(events.length,4)
  assert.equal(events.at(-1).quote_path,'unknown')
})
test('explicit direct, changed mode, forged claims and disabled tracker',()=>{
  const {events,window,c}=setup()
  c.trackFormStart(quote,{quote_plan:null})
  assert.equal(events[0].quote_path,'direct')
  c.trackPlanner('planner_action','soccer','invalid')
  c.trackPlanner('planner_open','unknown')
  c.recordAppliedPlan({mode:'soccer'},{})
  assert.equal(events.length,1)
  const token={}
  for(const mode of ['soccer','label'])c.recordAppliedPlan(c.tagPlannerBrief({},mode),token)
  c.trackLead(quote,'1',{quote_plan:token})
  assert.equal(events.at(-1).planner_mode,'label')
  window.location.pathname='/free-mockup/'
  c.trackPlanner('planner_open','soccer')
  assert.equal(events.length,4)
  window.location.pathname='/get-quote/'
  window.gtag=()=>{throw Error('unavailable')}
  assert.doesNotThrow(()=>c.trackPlanner('planner_ready','soccer'))
})
