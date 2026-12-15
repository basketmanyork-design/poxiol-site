import {buildBrief, matchBreakdown, rosterCsv, teamsFor, type Plan} from './kit-planner.ts'

function csv(rows: (string|number)[][]) {
  return '\uFEFF'+rows.map(row=>row.map(value=>{
    let text=String(value)
    if(typeof value==='string'&&/^\s*[=+\-@]/.test(text)) text="'"+text
    return /[",\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text
  }).join(',')).join('\r\n')+'\r\n'
}

// Each garment is priced once. Fees have separate rows, so a supplier can
// state "included" instead of silently counting a charge twice.
export function supplierCsv(p:Plan) {
  const brief=buildBrief(p)
  if(!brief)return ''
  const rows:(string|number)[][]=[
    ['Team','Line item','Qty','Unit','Specification','Supplier A','Supplier B','POXIOL']
  ]
  function add(team:string,item:string,count:number|string,unit:string,note:string){
    if(count!==0)rows.push([team,item,count,unit,note,'','',''])
  }
  function field(item:string,note:string){add('Order',item,'','',note)}
  field('Currency','Use the same currency and enter extended line amounts. Mark included charges and exclusions.')
  field('Project',brief.product+' / '+brief.quantity+' '+brief.unit+' / '+p.fabric)
  teamsFor(p).forEach((s,i)=>{
    const team='Team '+(i+1)
    const qty=Number(s.quantity)
    const item=(name:string,n:number,unit='pieces')=>add(team,name,n,unit,s.sizes)
    if(p.mode==='soccer'){
      const parts=matchBreakdown({...p,...s,groups:[]})
      if(parts){
        parts.forEach((part,index)=>{
          const name=['shirts','shorts','socks'][index]
          const unit=index===2?'pairs':'pieces'
          item('Home '+name,part.home,unit)
          item('Away '+name,part.away,unit)
          item('Shared '+name,part.shared,unit)
          item('Goalkeeper '+name,part.gk,unit)
        })
      }else{
        for(const [role,n] of [['Outfield',qty],['Goalkeeper',Number(s.keepers)]] as const){
          item(role+' shirts',n)
          if(p.kit!=='Jersey only')item(role+' shorts',n)
          if(p.kit.includes('socks'))item(role+' socks',n,'pairs')
        }
      }
    }else if(p.mode==='basketball'){
      item(p.jersey+' jerseys',qty)
      if(p.shorts!=='No shorts')item(p.shorts+' shorts',qty)
    }else if(p.mode==='training'){
      item('Training tops',qty)
      if(p.training!=='Top only')item(p.training==='Top and pants'?'Training pants':'Training shorts',qty)
    }else item(brief.product,qty,brief.unit)
  })
  if(p.mode==='soccer'&&(p.kit.includes('socks')||matchBreakdown(p)?.[2].total))field('Sock specification',p.socks)
  if(p.mode==='reorder')field('Reorder checks',[p.repeat,p.review,p.reference].join(' / '))
  field('Print',p.printing+(p.mode==='basketball'&&p.jersey==='Reversible'&&p.printing!=='No roster print'?' / '+p.mark:''))
  if(p.mode==='label')for(const label of p.labels)field(label,'Confirm quantity, minimum and setup cost')
  field('Sample and courier','Show separately from bulk and specify any applicable credit')
  field('Setup and artwork','Identify any one-time costs')
  field('Packing','Confirm pack split and cartons')
  field('Freight','Confirm destination, transport and delivery terms')
  field('Taxes and duties','List any exclusions')
  field('Bulk total','Sum included order lines once. Exclude sample costs.')
  field('Timing','Separate sample approval, production and transit')
  field('Validity','Confirm quote expiry and any minimums')
  return csv(rows)
}

// Read the matching POXIOL template only. The result contains counts and
// generated row numbers, never names, numbers, file names or cell contents.
export const fileLimit=1_000_000
const formatError='Save the current roster as a comma-separated UTF-8 CSV. Keep its headings and numbered rows.'
function parseRoster(source:string){
  if(!source||source.length>fileLimit||source.includes('\0'))throw Error(formatError)
  const rows:string[][]=[]
  let row:string[]=[],field='',quoted=false,closed=false
  const data=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n'
  for(let i=0;i<data.length;i++){
    const c=data[i]
    if(quoted){
      if(c!=='"')field+=c
      else if(data[i+1]==='"'){field+='"';i++}
      else {quoted=false;closed=true}
    }else if(c===','||c==='\n'){
      row.push(field.trim())
      if(row.length>20)throw Error(formatError)
      field='';closed=false
      if(c==='\n'){
        if(row.some(Boolean))rows.push(row)
        row=[]
        if(rows.length>1001)throw Error(formatError)
      }
    }else if(closed)throw Error(formatError)
    else if(c==='"'&&!field)quoted=true
    else if(c==='"')throw Error(formatError)
    else field+=c
  }
  if(quoted)throw Error(formatError)
  return rows
}

export function inspectRoster(p:Plan,source:string){
  const template=rosterCsv(p)
  if(!template)throw Error('Use a plan with 1 to 1,000 rows.')
  const [header,...expected]=parseRoster(template)
  const [columns,...rows]=parseRoster(source)
  if(!columns||columns.length!==header.length||header.some((title,i)=>title!==columns[i]))throw Error(formatError)
  if(expected.length!==rows.length)throw Error('The plan needs '+expected.length+' rows. This file has '+rows.length+'. Check each team total.')
  const issues=new Map<string,Set<number>>()
  const seenLines=new Set<number>(), numbers=new Map<string,number>()
  const counts={youth:0,adult:0,tops:0,bottoms:0,socks:0}
  function issue(label:string,line:number){
    const affected=issues.get(label)??new Set<number>()
    affected.add(line);issues.set(label,affected)
  }
  const print=['Numbers only','Names and numbers'].includes(p.printing)
  for(const row of rows){
    const read=(title:string)=>row[header.indexOf(title)]??''
    const line=Number(read('Line'))
    if(!Number.isInteger(line)||line<1||line>expected.length||seenLines.has(line)||row.length!==header.length)throw Error(formatError)
    seenLines.add(line)
    const spec=expected[line-1]
    const base=(title:string)=>spec[header.indexOf(title)]??''
    if(['Team','Role','Team size range','Shirts','Shorts','Sock pairs'].some(key=>base(key)!==read(key)))issue('Team, role or piece count differs from plan',line)
    const range=p.groups.length?base('Team size range'):p.sizes
    const system=read('Size system').toLowerCase()
    if(system==='youth')counts.youth++
    else if(system==='adult')counts.adult++
    else issue('Choose Youth or Adult',line)
    if(['Youth','Adult'].includes(range)&&range.toLowerCase()!==system)issue('Size system differs from team range',line)
    const tops=Number(base('Shirts')||1)
    const bottoms=Number(base('Shorts')||Number(header.includes('Bottom size')&&!(['label','teamwear','reorder'].includes(p.mode)&&p.unit==='pieces')))
    const socks=Number(base('Sock pairs')||Number(header.includes('Sock size')))
    if(!read('Top size'))issue('Missing top size',line)
    else counts.tops+=tops
    if(bottoms&&!read('Bottom size'))issue('Missing bottom size',line)
    else counts.bottoms+=bottoms
    if(socks&&!read('Sock size'))issue('Missing sock size',line)
    else counts.socks+=socks
    if(print){
      if(p.printing==='Names and numbers'&&!read('Display name'))issue('Missing print name',line)
      const number=read('Number (text)')
      if(!/^\d+$/.test(number))issue('Missing or invalid number',line)
      else{
        const key=base('Team')+'|'+number.replace(/^0+(?=\d)/,'')
        const other=numbers.get(key)
        if(other!==undefined){issue('Check repeated team number',other);issue('Check repeated team number',line)}
        else numbers.set(key,line)
      }
      if(p.mode==='basketball'&&p.jersey==='Reversible'&&p.mark==='Both sides'&&!/^(yes|ok|checked|approved|y|✓)$/i.test(read('Reverse print check')))issue('Confirm reverse print',line)
    }
  }
  const warnings=Array.from(issues,([name,lines])=>{
    const all=Array.from(lines).sort((a,b)=>a-b)
    return name+' · '+(all.length===1?'line ':'lines ')+all.slice(0,8).join(', ')+(all.length>8?' and '+(all.length-8)+' more':'')
  })
  return {rows:rows.length,...counts,warnings}
}

export const revisions=['Same artwork','New names or numbers','New artwork','Different fabric','New size or fit']
export function newLine(){
  return {team:'1',style:'',colour:'',size:'',original:'',repeat:'',revision:revisions[0]}
}
export type RepeatLine=ReturnType<typeof newLine>
export function compareReorder(p:Plan,lines:RepeatLine[]){
  const brief=buildBrief(p)
  if(!brief||p.mode!=='reorder'||!lines.length)throw Error('Complete the reorder quantities above.')
  const pending=teamsFor(p).map(team=>Number(team.quantity))
  const ids=new Set<string>()
  const rows=lines.map((l,i)=>{
    const key=[l.team,l.style,l.colour,l.size].map(s=>s.trim().toLowerCase())
    const team=Number(l.team)-1
    const fail=(reason:string)=>Error('Row '+(i+1)+' · '+reason)
    if(!Number.isInteger(team)||team<0||team>=pending.length||!key.every(Boolean)||!revisions.includes(l.revision))throw fail('Check team, style, colour, size and change.')
    const id=JSON.stringify(key)
    if(ids.has(id))throw fail('Combine duplicate team, style, colour and size lines.')
    ids.add(id)
    if(![l.original,l.repeat].every(q=>/^(0|[1-9]\d{0,6})$/.test(q)&&Number(q)<=1000000)||!(Number(l.original)+Number(l.repeat)))throw fail('Use whole quantities, including zero for an omitted line.')
    pending[team]-=Number(l.repeat)
    const action=l.repeat==='0'?'Omitted':l.revision==='Different fabric'?'Compare swatches and review a new sample':
      l.revision==='New size or fit'?'Check size chart and fit sample':
      l.revision!=='Same artwork'?'Request a new print proof':
      l.original==='0'?'Confirm new variant and sample needs':'Recheck fabric, colour and artwork availability'
    return {...l,delta:Number(l.repeat)-Number(l.original),action}
  })
  const gaps=pending.flatMap((n,i)=>n===0?[]:['Team '+(i+1)+' · '+Math.abs(n)+' '+brief.unit+(n>0?' short':' over plan')])
  return {rows,gaps,unit:brief.unit}
}
export function reorderCsv(p:Plan,lines:RepeatLine[]){
  const {rows,gaps,unit}=compareReorder(p,lines)
  if(gaps.length)return ''
  return csv([['Product','Team','Style','Colour','Size','Original '+unit,'Repeat '+unit,'Difference','Change','Review'],
    ...rows.map(r=>[p.product,r.team,r.style,r.colour,r.size,r.original,r.repeat,r.delta,r.revision,r.action])])
}
