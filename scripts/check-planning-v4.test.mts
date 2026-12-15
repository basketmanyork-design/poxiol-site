import {test} from 'node:test'
import assert from 'node:assert/strict'
import {buildBrief, initialPlan, rosterCsv, compareRows, sampleSheet, teamsFor} from '../lib/kit-planner.ts'
const a={...initialPlan('soccer'),quantity:'18',keepers:'2'}
const b={...a,groups:[{quantity:'10',keepers:'1',sizes:'Youth'}],kit:'Jersey only'}
test('groups are counted once including each goalkeeper and split correctly',()=>{
 const out=buildBrief(b)!
 assert.equal(out.quantity,31);assert.equal(out.unit,'pieces')
 assert.match(out.summary,/Team 2.*10 outfield.*1 goalkeeper.*Youth/)
 const lines=rosterCsv(b).trim().split('\r\n')
 assert.equal(lines.length,32);assert.equal(lines.filter(l=>l.includes('Goalkeeper')).length,3)
 assert.equal(lines.filter(l=>l.includes('Team 2')).length,11)
 assert.doesNotMatch(lines[0],/Bottom|Sock/)
 assert.equal(teamsFor(b).length,2)
})
test('incomplete groups, extra rows, total overflow and bad keeper counts cannot be applied',()=>{
 for(const n of ['0','','1.2',' 3','12x','1e3','+7','1000000']){
   const p={...b,groups:[{...b.groups[0],quantity:n}]}
   assert.equal(buildBrief(p),null);assert.equal(rosterCsv(p),'');assert.equal(sampleSheet(p),'')
 }
 assert.equal(buildBrief({...b,groups:Array(8).fill(b.groups[0])}),null)
 assert.equal(buildBrief({...b,groups:[{...b.groups[0],keepers:'-2'}]}),null)
})
test('comparison exposes scope, not price; choices for hidden fields cannot leak',()=>{
 assert.ok(compareRows(a,b).some(([k,l,r])=>k==='Total'&&l==='20 sets'&&r==='31 pieces'))
 assert.deepEqual(compareRows(a,{...a}),[])
 assert.ok(!JSON.stringify(compareRows(a,b)).includes('Jersey print'))
 assert.equal(buildBrief({...a,mode:'training',training:'Top only',keepers:'9'})!.quantity,18)
 assert.doesNotMatch(rosterCsv({...a,mode:'training',training:'Top only'}),/Bottom size/)
 assert.equal(buildBrief(a)!.quantity,20)
})
test('sample review is a blank working record, reorder has reference and follow-up instructions',()=>{
 const re={...initialPlan('reorder'),quantity:'12',reference:'Previous sample',review:'New print proof',checks:['Size and fit']}
 assert.match(buildBrief(re)!.summary,/Previous sample.*New print proof/)
 assert.match(sampleSheet(re),/Revision.*Date/)
 assert.match(sampleSheet(re),/Size and fit.*measurement/)
 assert.doesNotMatch(buildBrief({...re,mode:'teamwear'})!.summary,/Previous sample|New print proof/)
})
test('comparing identical choices ignores selection order and detects omissions',()=>{
 const a={...initialPlan('label'),quantity:'9',labels:['Hang tag','Neck label'],checks:['Size and fit','Logo placement']}
 const b={...a,labels:a.labels.slice().reverse(),checks:a.checks.slice().reverse()}
 assert.deepEqual(compareRows(a,b),[])
 assert.deepEqual(compareRows(a,{...b,labels:['Hang tag']}).map(r=>r[0]),['Packaging'])
 assert.deepEqual(compareRows(a,{...b,checks:['Size and fit']}).map(r=>r[0]),['Sample checks'])
})
