import test from 'node:test'
import assert from 'node:assert/strict'
import {initialPlan, rosterCsv, type Plan} from '../lib/kit-planner.ts'
import {supplierCsv, compareReorder, reorderCsv, inspectRoster, fileLimit, newLine} from '../lib/buyer-worksheet.ts'

const soccer={...initialPlan('soccer'),quantity:'22',keepers:'2',kit:'Home and away'}
function filled(p:Plan){
  const [header,...rows]=rosterCsv(p).trimEnd().split('\r\n')
  const h=header.split(',')
  return [header,...rows.map((s,i)=>{
    const row=s.split(',')
    for(const [key,value] of Object.entries({'Display name':'"Player, A"','Number (text)':String(i+1),'Size system':'Youth','Top size':'S','Bottom size':'M','Sock size':'L','Reverse print check':'Yes'})){
      if(h.includes(key))row[h.indexOf(key)]=value
    }
    return row.join(',')
  })].join('\r\n')
}
test('split quotes include exact outfield, shared and keeper amounts with empty supplier columns',()=>{
  const body=supplierCsv(soccer)
  assert.match(body,/Supplier A,Supplier B,POXIOL/)
  assert.match(body,/Shared shorts,22,pieces/)
  assert.match(body,/Goalkeeper socks,2,pairs/)
  assert.match(body,/Home shirts,22,pieces/)
  assert.match(body,/Away shirts,22,pieces/)
  assert.match(body,/Freight/)
  assert.ok(body.trimEnd().split('\r\n').slice(1).every(r=>r.endsWith(',,,')))
  assert.equal(supplierCsv({...soccer,quantity:'0'}),'')
})
test('pricing and roster piece totals agree across 18 two-team keeper, sock and short configurations',()=>{
  for(const keeperKit of ['Shirt only','One full kit','Two full kits'])for(const shortStyle of ['Shared','Separate'])for(const sockPairs of ['0','1','2']){
    const p={...soccer,keeperKit,shortStyle,sockPairs,groups:[{quantity:'3',keepers:'1',sizes:'Youth'}]}
    const rows=supplierCsv(p).split('\r\n').filter(line=>/^Team \d,/.test(line)).map(line=>line.split(','))
    const sum=(suffix:string)=>rows.filter(r=>r[1].endsWith(suffix)).reduce((n,row)=>n+Number(row[2]),0)
    const result=inspectRoster(p,filled(p))
    assert.deepEqual(result.warnings,[])
    assert.deepEqual([result.tops,result.bottoms,result.socks],[sum(' shirts'),sum(' shorts'),sum(' socks')])
  }
})
test('training, basketball, shirt-only, private label and teamwear avoid phantom items',()=>{
  assert.doesNotMatch(supplierCsv({...soccer,kit:'Jersey only'}),/shorts|socks/)
  assert.doesNotMatch(supplierCsv({...initialPlan('training'),quantity:'1',training:'Top only'}),/pants|shorts/)
  const p={...initialPlan('basketball'),quantity:'3',jersey:'Reversible',shorts:'No shorts',mark:'Both sides'}
  const sheet=supplierCsv(p)
  assert.match(sheet,/Reversible jerseys,3,pieces/)
  assert.doesNotMatch(sheet,/shorts/)
  assert.match(sheet,/Both sides/)
  assert.match(supplierCsv({...initialPlan('label'),quantity:'2',labels:['Neck label','Barcode']}),/Barcode/)
  assert.match(supplierCsv({...initialPlan('teamwear'),quantity:'2',unit:'pieces'}),/Other,2,pieces/)
  assert.match(inspectRoster(p,filled(p).replace('Yes','No')).warnings.join(),/reverse print/)
})
test('quoted names, BOM, Excel line sorting and doubled quotes accepted without exposing names or print numbers',()=>{
  const rows=filled(soccer).replace('"Player, A"','"Player ""A""\nName"').replace(',1,Youth',',09873,Youth').split('\r\n')
  const source='\uFEFF'+[rows[0],...rows.slice(1).reverse()].join('\r\n')
  const report=inspectRoster(soccer,source)
  assert.deepEqual(report,{rows:24,youth:24,adult:0,tops:46,bottoms:24,socks:46,warnings:[]})
  assert.doesNotMatch(JSON.stringify(report),/09873|Name|Player/)
})
test('duplicate numbers checked per team, missing top, bottom, sock and size system located',()=>{
  const p={...soccer,quantity:'2',keepers:'0',groups:[{quantity:'1',keepers:'0',sizes:'Youth'}]}
  const source=filled(p).replace(',3,Youth',',1,Youth')
  assert.deepEqual(inspectRoster(p,source).warnings,[])
  const bad=source.replace(',2,Youth,S,Team 1,Confirm later,M,L,',',01,,,Team 1,Confirm later,,,')
  const report=inspectRoster(p,bad)
  for(const text of ['repeated team number · lines 1, 2','Missing bottom','Missing top','Missing sock','Youth or Adult'])assert.ok(report.warnings.join().includes(text))
  assert.ok(!report.warnings.join().includes('1, 2, 3'))
  assert.match(inspectRoster(p,source.replace('Team 1','Team 2')).warnings.join(),/differs from plan/)
})
test('no roster print skips missing names and numbers, template and counts remain checked',()=>{
  const p={...soccer,printing:'No roster print'}
  const valid=filled(p).replaceAll(/"Player, A",\d+,/g,',,')
  assert.deepEqual(inspectRoster(p,valid).warnings,[])
  assert.match(inspectRoster(soccer,valid).warnings.join(),/Missing print name/)
  assert.match(inspectRoster(soccer,valid).warnings.join(),/invalid number/)
  for(const bad of [valid.replace('Outfield','"Outfield'),valid.replace('Line','Name'),valid.split('\r\n').slice(0,-1).join('\n'),valid.replace('2,Outfield','1,Outfield'),'a'.repeat(fileLimit+1)])assert.throws(()=>inspectRoster(p,bad))
  assert.throws(()=>inspectRoster({...p,quantity:'1001'},valid))
})
const plan={...initialPlan('reorder'),quantity:'4'}
const line={...newLine(),style:'One',colour:'Blue',size:'XL',original:'10',repeat:'4'}
test('reorder compares original vs repeat, flags shortages and excess and prevents duplicate or unsafe rows',()=>{
  const out=compareReorder(plan,[line])
  assert.equal(out.rows[0].delta,-6)
  assert.deepEqual(out.gaps,[])
  assert.throws(()=>compareReorder(plan,[line,{...line,size:'xl '}]))
  for(const repeat of ['-1','1.5','1000001',''])assert.throws(()=>compareReorder(plan,[{...line,repeat}]))
  assert.equal(reorderCsv(plan,[{...line,repeat:'3'}]),'')
  const grouped={...plan,groups:[{quantity:'3',keepers:'0',sizes:'Youth'}]}
  assert.deepEqual(compareReorder(grouped,[{...line,repeat:'7'}]).gaps,['Team 1 · 3 sets over plan','Team 2 · 3 sets short'])
  assert.deepEqual(compareReorder(grouped,[line,{...line,team:'2',repeat:'3'}]).gaps,[])
  assert.match(reorderCsv(plan,[{...line,style:'=2+2'}]),/'=2\+2/)
})
test('print changes, new variants, omissions, fit and fabric each prompt a targeted check',()=>{
  for(const [patch,pattern] of [[{revision:'New artwork'},/proof/],[{original:'0'},/variant/],[{repeat:'0'},/Omitted/],[{revision:'New size or fit'},/size chart/],[{revision:'Different fabric'},/swatches/]] as const){
    assert.match(compareReorder(plan,[{...line,...patch}]).rows[0].action,pattern)
  }
})
