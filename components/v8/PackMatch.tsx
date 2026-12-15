'use client'

import {useState} from 'react'
import styles from './SpecReference.module.css'

const marks=['Garment size','Hangtag size','Stock barcode','Bag barcode']
const fresh=()=>Array.from({length:2},()=>marks.map(()=>''))
export function checkPack(rows:string[][]){
  const clean=rows.map(row=>row.map(value=>value.trim()))
  const issues:string[]=[]
  clean.forEach(([size,tag,stock,bag],i)=>{
    if(size&&tag&&size!==tag)issues.push('Pack '+(i+1)+' has a size mismatch.')
    if(stock&&bag&&stock!==bag)issues.push('Pack '+(i+1)+' has a barcode mismatch.')
  })
  if(clean[0][0]&&clean[0][0].toLowerCase()===clean[1][0].toLowerCase())issues.push('Choose two different sizes.')
  if(clean[0][2]&&clean[0][2]===clean[1][2])issues.push('Check the duplicate stock barcode.')
  return issues.join(' ')||(clean.flat().some(v=>!v)?'Enter all eight marks to check both packs.':'Both pairs of marks match. Check the physical labels and carton before sign-off.')
}
export function PackMatch(){
  const [rows,setRows]=useState(fresh)
  const message=checkPack(rows)
  function save(){
    const data=['PACKED SAMPLE CHECK   /   Buyer notes','Style ______  Colour ______  Revision ______  Date ______',...rows.flatMap((row,i)=>['','Pack '+(i+1),...row.map((v,k)=>marks[k]+'  '+(v.trim()||'Unchecked'))]),'',message,'','[ ] Verify neck label artwork and care information against the approved file.','[ ] Scan bag and tag against the stock list. Confirm the correct size opens.','[ ] Reconcile units per size with the carton label and packing list.','[ ] Request minimums by trim, setup cost, unit charge and repeat cost in writing.','[ ] Ask whether a packaging change needs another sample and a revised schedule.','No approval or order has been sent.']
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([data.join('\r\n')],{type:'text/plain;charset=utf-8'}))
    link.download='poxiol-pack-review.txt';link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1500)
  }
  return <section className={styles.desk} aria-labelledby="pack-title" id="pack-check" data-clarity-mask="true">
    <div className={styles.top}><div><small>Private label · Pre-production</small><h3 id="pack-title">Do both sizes match the stock list?</h3></div>
    <p>Use two sizes of the same style and colour. Compare the sewn size with the hangtag, then the expected barcode with the bag. Keep leading zeros. Entries stay in this tab.</p></div>
    <details><summary>Check two packed samples</summary>
      <div className={styles.duo}>{rows.map((row,i)=><fieldset key={i}><legend>Pack {i+1}</legend>{row.map((v,k)=>
        <label key={k}>{marks[k]}<input autoComplete="off" spellCheck={false} maxLength={48} value={v} onChange={e=>setRows(rows.map((r,j)=>i===j?r.map((s,n)=>n===k?e.target.value:s):r))}/></label>)}</fieldset>)}</div>
      <div className={styles.bar}><output aria-live="polite">{message}</output>
        <button type="button" onClick={()=>setRows(fresh())}>Clear</button><button type="button" onClick={save}>Save packing review (.txt)</button>
      </div>
    </details>
    <p><b>Before a repeat run</b> · Confirm minimums separately for neck labels, tags and bags. Ask which setup charges repeat, whether a new proof is needed and how revisions affect dispatch. Match cartons to units by size.</p>
  </section>
}
