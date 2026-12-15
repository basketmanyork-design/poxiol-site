import type {BuyerRoleHint} from './inquiry-context.ts'

export const modes = {
  soccer: 'Soccer kits', basketball: 'Basketball', training: 'Training wear',
  label: 'Private label', reorder: 'Reorders', teamwear: 'Teamwear'
} as const
export type Mode = keyof typeof modes
export const plannerMode = (text?:string|null):Mode|null =>
  text && Object.hasOwn(modes,text) ? text as Mode : null

export const garments = ['Soccer Uniforms','Basketball Uniforms','Baseball Uniforms','Training Sets','Running & Track Uniforms','Warm-Up Wear','Other']
export const labels = ['Neck label','Size label','Care label','Hang tag','Barcode','Individual bag']
const buyerRoles = new Map<string,BuyerRoleHint>([
  ['Team or club','Team / School / Club'],
  ['School or academy','Team / School / Club'],
  ['Sports brand','Brand / Reseller'],
  ['Retailer or distributor','Brand / Reseller']
])
export const buyerChoices = ['Confirm later',...Array.from(buyerRoles.keys())]
export const sampleChecks = ['Size and fit','Fabric and colour','Logo placement','Names and numbers','Packing layout']
export const fabricNotes = {
  'Compare samples': 'Compare the same size and artwork on two swatches. Ask for fibre content, weight and finish.',
  Mesh: 'Check airflow and coverage together. Hold the sample over a contrasting colour to assess show-through.',
  Interlock: 'Compare the smooth face, stretch recovery and print edges with your reference swatch.',
  'Stretch knit': 'Review movement and recovery in the intended fit. Check the artwork at full stretch.'
}
// Training mode always generates a training-set brief. Warm-up jackets and
// trousers need the editable product and units offered by the teamwear mode.
export function entryMode(mode: Mode, product: string): Mode {
  return mode === 'training' && product === 'Warm-Up Wear' ? 'teamwear' : mode
}
export function initialPlan(mode:Mode,product = ''){
  return {mode,groups:[] as Squad[],reference:'To be located',review:'Confirm changes first',quantity:'',keepers:'0',kit:'Shirt, shorts and socks',socks:'Club colours',jersey:'Single layer',
    shortStyle:'Shared',sockPairs:'2',keeperKit:'One full kit',
    shorts:'Single layer',mark:'One side',sizes:'Confirm later',printing:mode==='label'?'Confirm later':'Names and numbers',fabric:'Compare samples',
    product:mode==='teamwear' && garments.includes(product) ? product : mode==='reorder'?'Soccer Uniforms':'Other',unit:'sets' as 'sets'|'pieces',labels:[] as string[],
    checks:[] as string[],training:'Top and pants',repeat:'Sizes and quantities only', buyer:'Confirm later'}
}
export type Plan = ReturnType<typeof initialPlan>
export function availableChecks(printing:string){
  return ['Names and numbers','Numbers only'].includes(printing)
    ? sampleChecks : sampleChecks.filter(check=>check!=='Names and numbers')
}
function selectedChecks(p:Plan){
  const allowed=availableChecks(p.printing)
  return p.checks.filter(check=>allowed.includes(check))
}
// Teamwear quantities can represent pieces or several squads. Keep that draft
// intact and ask for player counts separately, even when its unit was sets.
export function soccerUpgrade(source:Plan,existing?:Plan){
  const scope=buildBrief(source)
  const reference=scope ? scope.quantity+' '+(scope.quantity===1?scope.unit.slice(0,-1):scope.unit) : ''
  const plan=existing??{
    ...initialPlan('soccer'),kit:'Home and away',buyer:source.buyer,
    sizes:source.groups.length?'Confirm later':source.sizes,
    fabric:source.fabric,printing:source.printing,checks:source.checks
  }
  return {plan,reference}
}
const count = (n:string)=>/^(0|[1-9]\d{0,6})$/.test(n) ? Number(n) : NaN
function counts(p:Plan) {
  const teams=teamsFor(p)
  if(teams.length>8 || teams.some(t=>!(count(t.quantity)>0) || (p.mode==='soccer'&&!(count(t.keepers)>=0))))return null
  const qty=teams.reduce((n,t)=>n+count(t.quantity),0)
  const keepers=p.mode==='soccer'?teams.reduce((n,t)=>n+count(t.keepers),0):0
  const quantity=qty+keepers
  if(!(qty>0 && keepers>=0 && quantity<=1000000))return null
  return {teams,qty,keepers,quantity}
}
export function matchBreakdown(p:Plan) {
  const c=counts(p)
  if(!c||p.mode!=='soccer'||p.kit!=='Home and away')return null
  if(!['Shared','Separate'].includes(p.shortStyle)||!['0','1','2'].includes(p.sockPairs)||
    (c.keepers&&!['One full kit','Two full kits','Shirt only'].includes(p.keeperKit)))return null
  const {qty,keepers}=c
  const full=keepers*(p.keeperKit==='Two full kits'?2:p.keeperKit==='One full kit'?1:0)
  const separate=p.shortStyle==='Separate'?qty:0
  const row=(name:string,home:number,away:number,shared:number,gk:number)=>({name,home,away,shared,gk,total:home+away+shared+gk})
  return [row('Shirts',qty,qty,0,full||keepers),row('Shorts',separate,separate,qty-separate,full),
    row('Socks (pairs)',p.sockPairs==='2'?qty:0,p.sockPairs==='2'?qty:0,p.sockPairs==='1'?qty:0,full)]
}
export function buildBrief(p:Plan) {
  const c=counts(p)
  if(!c)return null
  const {teams,qty,keepers,quantity}=c
  let product=p.product
  let unit=p.unit
  const buyerRole=buyerRoles.get(p.buyer)
  const lines = [modes[p.mode]+' · '+(buyerRole?p.buyer:'Buyer to confirm')]
  if(p.mode==='soccer'){
    product='Soccer Uniforms'
    unit=p.kit==='Jersey only'?'pieces':'sets'
    lines.push(p.kit+' · '+qty+' outfield + '+keepers+' goalkeeper'+(keepers===1?'':'s')+'. '+(keepers?'Review keeper colours separately.':''))
    if(p.kit.includes('socks')) lines.push('Socks: '+p.socks+'.')
    if(p.kit==='Home and away'){
      const parts=matchBreakdown(p)
      if(!parts)return null
      lines.push('One set per player. Quote these totals, including goalkeepers:',
        ...parts.map(r=>r.name+': '+r.total+' ('+r.home+' home, '+r.away+' away, '+r.shared+' shared, '+r.gk+' keeper).'))
      if(keepers)lines.push('Per keeper: '+p.keeperKit+'.')
      if(parts[2].total)lines.push('Socks: '+p.socks+'.')
    }
  }else if(p.mode==='basketball'){
    product='Basketball Uniforms'
    unit=p.shorts==='No shorts'?'pieces':'sets'
    lines.push(p.jersey+' jersey · '+(unit==='pieces'?'No shorts':p.shorts+' shorts')+'.')
    if(p.jersey==='Reversible' && p.printing!=='No roster print')lines.push('Jersey personalisation: '+p.mark+'.')
  }else if(p.mode==='training'){
    product='Training Sets'
    unit=p.training==='Top only'?'pieces':'sets'
    lines.push('Training wear: '+p.training+'.')
  }else if(p.mode==='reorder'){
    lines.push('Check previous design reference, fabric availability and timing. Changes: '+p.repeat+'.','Reference: '+p.reference+' · Review: '+p.review+'.')
  }
  if(!garments.includes(product))return null
  lines.push('Quote scope: '+quantity+' '+(quantity===1?unit.slice(0,-1):unit)+' · '+product+'.','Sizing: '+(p.groups.length?'See team split':p.sizes)+'. Print: '+p.printing+'.','Fabric to review: '+p.fabric+'.')
  if(p.groups.length)lines.push('Pack separately by team:',...teams.map((t,i)=>teamLine(p,t,i)))
  if(p.mode==='label'){
    lines.push('Please itemise branding and packing: '+(p.labels.join(', ')||'Options to discuss')+'.')
    if(p.labels.length)lines.push('Please confirm minimum quantities and any setup fees for each selected item.')
  }
  const checks=selectedChecks(p)
  if(checks.length)lines.push('Before bulk production, review: '+checks.join(', ')+'.')
  return {product,quantity,unit,summary:lines.map(v=>v.trim()).join('\n'),...(buyerRole?{buyerRole}:{})}
}
// The worksheet is generated locally. No personal details are requested or sent.
export function rosterCsv(p:Plan){
  const b=buildBrief(p)
  if(!b || b.quantity>1000)return ''
  const soccer=p.mode==='soccer', shorts=soccer?b.unit==='sets':p.mode==='basketball'?p.shorts!=='No shorts':p.mode==='training'?p.training!=='Top only':true
  const header=['Line','Role','Display name','Number (text)','Size system','Top size']
  if(p.groups.length)header.push('Team','Team size range')
  if(shorts)header.push('Bottom size')
  if(soccer&&(p.kit.includes('socks')||matchBreakdown(p)?.[2].total))header.push('Sock size')
  if(soccer&&p.kit==='Home and away')header.push('Shirts','Shorts','Sock pairs')
  if(p.mode==='basketball'&&p.jersey==='Reversible')header.push('Reverse print check')
  header.push('Approved')
  const rows:string[]=[]
  teamsFor(p).forEach((t,g)=>{
    const size=['Youth','Adult','Mixed youth and adult'].includes(t.sizes)?t.sizes:'Confirm later'
    const n=Number(t.quantity)+(soccer?Number(t.keepers):0)
    for(let i=0;i<n;i++){
      const line=Array<string>(header.length).fill('')
      line[0]=String(rows.length+1)
      line[1]=soccer?(i<Number(t.quantity)?'Outfield':'Goalkeeper'):'Player'
      if(p.groups.length){line[6]='Team '+(g+1);line[7]=size}
      if(soccer&&p.kit==='Home and away'){
        const full=p.keeperKit==='Two full kits'?2:p.keeperKit==='One full kit'?1:0
        const amounts=i<Number(t.quantity)?[2,p.shortStyle==='Shared'?1:2,Number(p.sockPairs)]:[full||1,full,full]
        amounts.forEach((n,j)=>{line[header.indexOf('Shirts')+j]=String(n)})
      }
      rows.push(line.join(','))
    }
  })
  return [header.join(','),...rows].join('\r\n')+'\r\n'
}
export type Squad = {quantity:string; keepers:string; sizes:string}
export const teamsFor=(p:Plan):Squad[]=>[{quantity:p.quantity,keepers:p.keepers,sizes:p.sizes},...p.groups]
const teamLine=(p:Plan,t:Squad,i:number)=>'Team '+(i+1)+': '+(p.mode==='soccer'?
  t.quantity+' outfield + '+t.keepers+' goalkeeper'+(t.keepers==='1'?'':'s'):t.quantity+' total')+' · '+t.sizes

export function compareRows(a:Plan,b:Plan):string[][] {
  function columns(p:Plan){
    const item=buildBrief(p)
    if(!item)return null
    const rows:Record<string,string>={
      'Total':item.quantity+' '+(item.quantity===1?item.unit.slice(0,-1):item.unit),
      'Product':item.product, 'Buyer':p.buyer,
      'Teams':teamsFor(p).map((t,i)=>teamLine(p,t,i)).join('\n'),
      'Print':p.printing,'Fabric':p.fabric
    }
    if(p.mode==='soccer'){
      rows.Kit=p.kit
      if(p.kit.includes('socks'))rows.Socks=p.socks
      const parts=matchBreakdown(p)
      if(parts){
        for(const r of parts)rows[r.name]=String(r.total)
        rows['Outfield shorts']=p.shortStyle
        rows['Outfield sock pairs']=p.sockPairs
        if(parts[0].gk)rows['Per keeper']=p.keeperKit
        if(parts[2].total)rows.Socks=p.socks
      }
    }
    if(p.mode==='basketball'){
      rows.Jersey=p.jersey
      rows.Shorts=p.shorts
      if(p.jersey==='Reversible'&&p.printing!=='No roster print')rows['Jersey print']=p.mark
    }
    if(p.mode==='label')rows.Packaging=labels.filter(label=>p.labels.includes(label)).join(', ')
    if(p.mode==='training')rows.Pieces=p.training
    if(p.mode==='reorder')Object.assign(rows,{Changes:p.repeat,Reference:p.reference,Review:p.review})
    rows['Sample checks']=availableChecks(p.printing).filter(check=>p.checks.includes(check)).join(', ')
    return rows
  }
  const l=columns(a),r=columns(b)
  if(!l||!r)return []
  return Array.from(new Set([...Object.keys(l),...Object.keys(r)])).filter(k=>l[k]!==r[k]).map(k=>[k,l[k]||'—',r[k]||'—'])
}
export function sampleOptions(p:Plan):string[]{
  if(p.mode==='soccer'){
    const options=p.kit==='Home and away'?['Home shirt','Away shirt']:['Outfield shirt']
    if(p.kit==='Home and away'&&p.shortStyle==='Separate')options.push('Home shorts','Away shorts')
    else if(p.kit!=='Jersey only')options.push('Outfield shorts')
    if(teamsFor(p).some(t=>count(t.keepers)>0)){
      if(p.kit==='Home and away'&&p.keeperKit==='Two full kits')options.push('Home goalkeeper shirt','Away goalkeeper shirt','Home goalkeeper shorts','Away goalkeeper shorts')
      else{
        options.push('Goalkeeper shirt')
        if(p.kit!=='Jersey only'&&!(p.kit==='Home and away'&&p.keeperKit==='Shirt only'))options.push('Goalkeeper shorts')
      }
    }
    return options
  }
  if(p.mode==='basketball')return p.shorts==='No shorts'?['Jersey']:['Jersey','Shorts']
  if(p.mode==='training')return p.training==='Top only'?['Training top']:['Training top',p.training==='Top and pants'?'Pants':'Shorts']
  return ['One garment from this range']
}
export function sampleRequest(p:Plan,selection:string){
  const b=buildBrief(p)
  if(!b||!sampleOptions(p).includes(selection))return null
  return {product:b.product,quantity:1,unit:'pieces' as const,...(b.buyerRole?{buyerRole:b.buyerRole}:{}),
    bulk:{quantity:String(b.quantity),unit:b.unit},
    summary:['Sample requested: 1 piece · '+selection+'. Subject to review.',
      'Planned bulk order for context only (not the sample quantity):',
      b.summary.replace('Quote scope:','Estimated bulk:').replace('Quote these totals','Bulk totals')].join('\n')}
}
export function sampleSheet(p:Plan){
  const item=buildBrief(p)
  if(!item)return ''
  const cues:Record<string,string>={
    'Size and fit':'Check the agreed measurement points and tolerances against the size chart.',
    'Fabric and colour':'Compare the swatch and approved colour reference in the same light.',
    'Logo placement':'Match artwork revision, position and dimensions against the proof.',
    'Names and numbers':'Check each printed side against the final roster.',
    'Packing layout':p.mode==='label'?'Compare the garment size, hang tag and bag barcode against the approved size list.':'Match each size and bag label with the team and carton list.'
  }
  const checks=selectedChecks(p)
  return ['SAMPLE REVIEW  /  Working copy only','Reference: ______   Revision: ______   Date: ______',item.summary,
    'Mark each line after checking the physical sample.',
    ...(checks.length?checks:availableChecks(p.printing)).map(k=>'[ ] '+k+' · '+cues[k]+'\n    Observation / revision needed: _____________________'),
    'Before dispatch: Request revision photos. Confirm sample and logo charges, any credit toward bulk, shipping scope and exclusions in writing.',
    'Open questions: _____________________','Next review date: ___________'].join('\r\n\r\n')
}
