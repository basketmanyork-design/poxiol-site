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
  return {mode,quantity:'',keepers:'0',kit:'Shirt, shorts and socks',socks:'Club colours',jersey:'Single layer',
    shorts:'Single layer',mark:'One side',sizes:'Confirm later',printing:'Names and numbers',fabric:'Compare samples',
    product:mode==='reorder'?'Soccer Uniforms':'Other',unit:'sets' as 'sets'|'pieces',labels:[] as string[],
    checks:[] as string[],training:'Top and pants',repeat:'Sizes and quantities only', buyer:'Team or club'}
}
export type Plan = ReturnType<typeof initialPlan>
const count = (n:string)=>/^(0|[1-9]\d{0,6})$/.test(n) ? Number(n) : NaN
export function buildBrief(p:Plan) {
  const qty=count(p.quantity)
  const keepers=p.mode==='soccer'?count(p.keepers):0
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
    lines.push('Check previous design reference, fabric availability and timing. Changes: '+p.repeat+'.')
  }
  if(!garments.includes(product))return null
  lines.push('Quote scope: '+quantity+' '+(quantity===1?unit.slice(0,-1):unit)+' · '+product+'.','Sizing: '+p.sizes+'. Print: '+p.printing+'.','Fabric to review: '+p.fabric+'.')
  if(p.mode==='label')lines.push('Please itemise branding and packing: '+(p.labels.join(', ')||'Options to discuss')+'.')
  if(p.checks.length)lines.push('Before bulk production, review: '+p.checks.join(', ')+'.')
  return {product,quantity,unit,summary:lines.map(v=>v.trim()).join('\n')}
}
// The worksheet is generated locally. No personal details are requested or sent.
export function rosterCsv(p:Plan){
  const b=buildBrief(p)
  if(!b || b.quantity>1000)return ''
  const soccer=p.mode==='soccer', shorts=soccer?b.unit==='sets':p.mode==='basketball'?p.shorts!=='No shorts':true
  const header=['Line','Role','Display name','Number (text)','Size system','Top size']
  if(shorts)header.push('Bottom size')
  if(soccer&&p.kit.includes('socks'))header.push('Sock size')
  if(p.mode==='basketball'&&p.jersey==='Reversible')header.push('Reverse print check')
  header.push('Approved')
  const rows=Array.from({length:b.quantity},(_,i)=>{
    const role=soccer?(i<Number(p.quantity)?'Outfield':'Goalkeeper'):'Player'
    return [i+1,role,...Array(header.length-2).fill('')].join(',')
  })
  return [header.join(','),...rows].join('\r\n')+'\r\n'
}
