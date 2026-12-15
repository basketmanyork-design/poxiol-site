export const modes = {
  soccer: 'Soccer kits', basketball: 'Basketball', training: 'Training wear',
  label: 'Private label', reorder: 'Reorders', teamwear: 'Teamwear'
} as const
export type Mode = keyof typeof modes
export const plannerMode = (text?:string|null):Mode|null =>
  text && Object.hasOwn(modes,text) ? text as Mode : null

export const garments = ['Soccer Uniforms','Basketball Uniforms','Baseball Uniforms','Training Sets','Running & Track Uniforms','Warm-Up Wear','Other']
export const labels = ['Neck label','Size label','Care label','Hang tag','Barcode','Individual bag']
export const sampleChecks = ['Size and fit','Fabric and colour','Logo placement','Names and numbers','Packing layout']
export const fabricNotes = {
  'Compare samples': 'Compare the same size and artwork on two swatches. Ask for fibre content, weight and finish.',
  Mesh: 'Check airflow and coverage together. Hold the sample over a contrasting colour to assess show-through.',
  Interlock: 'Compare the smooth face, stretch recovery and print edges with your reference swatch.',
  'Stretch knit': 'Review movement and recovery in the intended fit. Check the artwork at full stretch.'
}
export function initialPlan(mode:Mode){
  return {mode,groups:[] as Squad[],reference:'To be located',review:'Confirm changes first',quantity:'',keepers:'0',kit:'Shirt, shorts and socks',socks:'Club colours',jersey:'Single layer',
    shorts:'Single layer',mark:'One side',sizes:'Confirm later',printing:'Names and numbers',fabric:'Compare samples',
    product:mode==='reorder'?'Soccer Uniforms':'Other',unit:'sets' as 'sets'|'pieces',labels:[] as string[],
    checks:[] as string[],training:'Top and pants',repeat:'Sizes and quantities only', buyer:'Team or club'}
}
export type Plan = ReturnType<typeof initialPlan>
const count = (n:string)=>/^(0|[1-9]\d{0,6})$/.test(n) ? Number(n) : NaN
export function buildBrief(p:Plan) {
  const teams=teamsFor(p)
  if(teams.length>8 || teams.some(t=>!(count(t.quantity)>0) || (p.mode==='soccer'&&!(count(t.keepers)>=0))))return null
  const qty=teams.reduce((n,t)=>n+count(t.quantity),0)
  const keepers=p.mode==='soccer'?teams.reduce((n,t)=>n+count(t.keepers),0):0
  const quantity=qty+keepers
  if(!(qty>0 && keepers>=0 && quantity<=1000000))return null
  let product=p.product
  let unit=p.unit
  const lines = [modes[p.mode]+' · '+p.buyer]
  if(p.mode==='soccer'){
    product='Soccer Uniforms'
    unit=p.kit==='Jersey only'?'pieces':'sets'
    lines.push(p.kit+' · '+qty+' outfield + '+keepers+' goalkeeper'+(keepers===1?'':'s')+'. '+(keepers?'Review keeper colours separately.':''))
    if(p.kit.includes('socks')) lines.push('Socks: '+p.socks+'.')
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
  if(p.mode==='label')lines.push('Please itemise branding and packing: '+(p.labels.join(', ')||'Options to discuss')+'.')
  if(p.checks.length)lines.push('Before bulk production, review: '+p.checks.join(', ')+'.')
  return {product,quantity,unit,summary:lines.map(v=>v.trim()).join('\n')}
}
// The worksheet is generated locally. No personal details are requested or sent.
export function rosterCsv(p:Plan){
  const b=buildBrief(p)
  if(!b || b.quantity>1000)return ''
  const soccer=p.mode==='soccer', shorts=soccer?b.unit==='sets':p.mode==='basketball'?p.shorts!=='No shorts':p.mode==='training'?p.training!=='Top only':true
  const header=['Line','Role','Display name','Number (text)','Size system','Top size']
  if(p.groups.length)header.push('Team','Team size range')
  if(shorts)header.push('Bottom size')
  if(soccer&&p.kit.includes('socks'))header.push('Sock size')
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
    }
    if(p.mode==='basketball'){
      rows.Jersey=p.jersey
      rows.Shorts=p.shorts
      if(p.jersey==='Reversible'&&p.printing!=='No roster print')rows['Jersey print']=p.mark
    }
    if(p.mode==='label')rows.Packaging=labels.filter(label=>p.labels.includes(label)).join(', ')
    if(p.mode==='training')rows.Pieces=p.training
    if(p.mode==='reorder')Object.assign(rows,{Changes:p.repeat,Reference:p.reference,Review:p.review})
    rows['Sample checks']=sampleChecks.filter(check=>p.checks.includes(check)).join(', ')
    return rows
  }
  const l=columns(a),r=columns(b)
  if(!l||!r)return []
  return Array.from(new Set([...Object.keys(l),...Object.keys(r)])).filter(k=>l[k]!==r[k]).map(k=>[k,l[k]||'—',r[k]||'—'])
}
export function sampleSheet(p:Plan){
  const item=buildBrief(p)
  if(!item)return ''
  const cues:Record<string,string>={
    'Size and fit':'Check the agreed measurement points and tolerances against the size chart.',
    'Fabric and colour':'Compare the swatch and approved colour reference in the same light.',
    'Logo placement':'Match artwork revision, position and dimensions against the proof.',
    'Names and numbers':'Check each printed side against the final roster.',
    'Packing layout':'Match each size and bag label with the team and carton list.'
  }
  return ['SAMPLE REVIEW  /  Working copy only','Reference: ______   Revision: ______   Date: ______',item.summary,
    'Mark each line after checking the physical sample.',
    ...(p.checks.length?p.checks:sampleChecks).map(k=>'[ ] '+k+' · '+cues[k]+'\n    Observation / revision needed: _____________________'),
    'Before dispatch: Request revision photos. Confirm sample and logo charges, any credit toward bulk, shipping scope and exclusions in writing.',
    'Open questions: _____________________','Next review date: ___________'].join('\r\n\r\n')
}
