'use client'

import {useRef, useState} from 'react'
import {buildBrief, teamsFor, type Plan} from '@/lib/kit-planner'
import {supplierCsv, compareReorder, fileLimit, inspectRoster, newLine, reorderCsv, revisions, type RepeatLine} from '@/lib/buyer-worksheet'
import css from './BuyerWorksheet.module.css'

function save(name:string,content:string){
  if(!content)return
  const link=document.createElement('a')
  const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}))
  link.href=url
  link.download='poxiol-'+name+'.csv'
  link.click()
  window.setTimeout(()=>URL.revokeObjectURL(url),3000)
}

function Roster({plan,download}:{plan:Plan;download:()=>void}){
  const [result,setResult]=useState<ReturnType<typeof inspectRoster>>()
  const [error,setError]=useState('')
  const [checking,setChecking]=useState(false)
  const picker=useRef<HTMLInputElement>(null)
  async function read(file:File){
    setError('')
    setResult(undefined)
    if(file.size>fileLimit){setError('Choose a CSV under 1 MB.');return}
    setChecking(true)
    try{
      const source=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
      try{setResult(inspectRoster(plan,source))}
      catch(e){setError(e instanceof Error?e.message:'Check the roster format.')}
    }catch{setError('Choose a readable UTF-8 CSV.')}
    finally{setChecking(false)}
  }
  const printed=['Names and numbers','Numbers only'].includes(plan.printing)
  return <>
    <p>Fill the current template offline. Keep its numbered rows and mark each size system Youth or Adult. {printed?'Keep jersey numbers as text. ':''}
      {printed&&plan.mode==='basketball'&&plan.jersey==='Reversible'&&plan.mark==='Both sides'?'Enter Yes after checking the reverse print. ':''}
      Only summary counts and line references appear here. Your roster stays on this device.</p>
    <div className={css.actions}>
      <button type="button" onClick={download}>Save blank roster</button>
      <button type="button" disabled={checking} onClick={()=>picker.current?.click()}>{checking?'Checking…':'Check completed CSV'}</button>
      <input ref={picker} hidden aria-label="Completed roster CSV" type="file" accept=".csv,text/csv"
        onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(file)void read(file)}}/>
    </div>
    <div role="status">
      {error&&<p className={css.warn}>{error}</p>}
      {result&&<div className={css.result}>
        <strong>{result.rows} rows checked · {result.youth} youth · {result.adult} adult</strong>
        <p>Sized pieces · {result.tops} tops · {result.bottoms} bottoms · {result.socks} sock pairs</p>
        {result.warnings.length?<ul>{result.warnings.map(w=><li key={w}>{w}</li>)}</ul>:
          <p>No missing required sizes or print details found. Confirm fit and artwork separately.</p>}
      </div>}
    </div>
  </>
}

function Reorder({plan}:{plan:Plan}){
  const [lines,setLines]=useState([newLine()])
  // Keep typed variants, but only allow export for the plan the buyer checked.
  const planKey=JSON.stringify(plan)
  const [review,setReview]=useState<string|null>(null)
  const edit=(i:number,changes:Partial<RepeatLine>)=>{
    setLines(lines.map((line,index)=>index===i?{...line,...changes}:line));setReview(null)
  }
  let result:ReturnType<typeof compareReorder>|undefined,error=''
  if(review===planKey){
    try{result=compareReorder(plan,lines)}
    catch(e){error=e instanceof Error?e.message:'Check the reorder rows.'}
  }
  const teams=teamsFor(plan)
  return <>
    <p>Copy one row per team, style, colour and size. Use zero for a new or omitted variant. Repeat quantities must match the team totals above. These working notes stay separate from the quote form.</p>
    {lines.map((l,i)=><fieldset key={i} className={css.variant}>
      <legend>Row {i+1}</legend>
      <div className={css.grid}>
        <label>Team<select value={l.team} onChange={e=>edit(i,{team:e.currentTarget.value})}>
          {Number(l.team)>teams.length&&<option value={l.team}>Select team</option>}
          {teams.map((_,index)=><option key={index} value={index+1}>Team {index+1}</option>)}
        </select></label>
        {(['style','colour','size','original','repeat'] as const).map(key=>{
          const qty=key==='original'||key==='repeat'
          return <label key={key}>{{style:'Style',colour:'Colour',size:'Size',original:'Original '+plan.unit,repeat:'Repeat '+plan.unit}[key]}
            <input value={l[key]} maxLength={qty?7:48} inputMode={qty?'numeric':'text'} autoComplete="off" onChange={e=>edit(i,{[key]:e.currentTarget.value})}/>
          </label>
        })}
        <label className={css.wide}>Print or material change<select value={l.revision} onChange={e=>edit(i,{revision:e.currentTarget.value})}>
          {revisions.map(v=><option key={v}>{v}</option>)}
        </select></label>
      </div>
      {lines.length>1&&<button type="button" className={css.remove} onClick={()=>{setLines(lines.filter((_,j)=>j!==i));setReview(null)}}>Remove row {i+1}</button>}
    </fieldset>)}
    <div className={css.actions}>
      <button type="button" disabled={lines.length>=100} onClick={()=>{setLines([...lines,newLine()]);setReview(null)}}>+ Add row</button>
      <button type="button" onClick={()=>setReview(planKey)}>Compare reorder</button>
    </div>
    <div role="status">
      {error&&<p className={css.warn}>{error}</p>}
      {result&&<div className={css.result}>
        <strong>{result.gaps.length?'Review team totals':'Repeat quantities match your plan'}</strong>
        {result.gaps.map(g=><p className={css.warn} key={g}>{g}</p>)}
        {result.rows.map((r,i)=><p key={i}><b>Row {i+1} · {r.original} → {r.repeat} {result!.unit} ({r.delta>0?'+':''}{r.delta})</b><br/>{r.action}</p>)}
      </div>}
    </div>
    {result&&!result.gaps.length&&<div className={css.actions}><button type="button" onClick={()=>save('reorder-review',reorderCsv(plan,lines))}>Save reorder review (.csv)</button></div>}
  </>
}

export default function BuyerWorksheet({plan,download}:{plan:Plan;download:()=>void}){
  const [roster,setRoster]=useState(false)
  const brief=buildBrief(plan)
  const repeat=plan.mode==='reorder'
  return <section className={css.tools} id="buyer-worksheet" aria-label="Buyer worksheets" data-clarity-mask="true">
    <details id="supplier-sheet">
      <summary>Compare supplier quotes</summary>
      <p>Send the same item list to each supplier. Record three offers side by side in one currency. Check print, setup, freight and exclusions before comparing totals.</p>
      {brief?<div className={css.actions}><button type="button" onClick={()=>save('supplier-comparison',supplierCsv(plan))}>Save pricing worksheet (.csv)</button></div>:<p>Complete the quantities above to download your sheet.</p>}
    </details>
    {repeat&&<details id="reorder-check">
      <summary>Check original and repeat quantities</summary>
      <Reorder plan={plan}/>
    </details>}
    <details id="roster-check" onToggle={e=>setRoster(e.currentTarget.open)}>
      <summary>Check a team roster on this device</summary>
      {!brief||brief.quantity>1000?<p>Use a plan with 1 to 1,000 rows to check a roster.</p>:
        roster&&<Roster key={JSON.stringify(plan)} plan={plan} download={download}/>}
    </details>
  </section>
}
