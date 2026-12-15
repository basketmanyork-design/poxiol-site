'use client'

import {useState} from 'react'
import {contextualInquiryHref} from '@/lib/inquiry-context'
import type {V8MediaAsset} from '@/lib/v8/types'
import styles from './SpecReference.module.css'

type Source = {id:string;src:string;width:number;height:number;crops:{label:string;rect:number[]}[]}
const labels = ['Collar','Sleeve','Fabric']
const sample = (soccer:boolean, style:string) => contextualInquiryHref('/sample-order/',soccer
  ? {product:'Soccer Uniforms',sport:'Soccer',source:'/products/soccer-jerseys/',style}
  : {product:'Basketball Uniforms',sport:'Basketball',source:'/products/basketball-uniforms/',style})

export function SoccerReference({sources}:{sources:Source[]}) {
  const [choices,choose]=useState([0,0,0])
  const options=sources.map((a,i)=>a.crops[choices[i]])
  const ref=options.map(o=>o.label.replace(' — ','')).join(' / ')
  return <section className={styles.desk} id="specification" aria-labelledby="kit-spec">
    <div className={styles.top}><div><small>Original design references</small><h3 id="kit-spec">Choose a collar, sleeve and fabric</h3></div>
    <p>Choose three references for your sample. Confirm fibre content, fabric weight and sizing before bulk pricing.</p></div>
    <div className={styles.grid}>{sources.map((a,i)=><div className={styles.pick} key={a.id}>
      <svg viewBox={options[i].rect.join(' ')} role="img" aria-label={labels[i]+' '+options[i].label} preserveAspectRatio="xMidYMid meet"><defs><clipPath id={'spec-crop-'+a.id} clipPathUnits="userSpaceOnUse"><rect x={options[i].rect[0]} y={options[i].rect[1]} width={options[i].rect[2]} height={options[i].rect[3]}/></clipPath></defs>
        <image clipPath={'url(#spec-crop-'+a.id+')'} href={a.src} width={a.width} height={a.height}/></svg>
      <label>{labels[i]}<select value={choices[i]} onChange={e=>choose(choices.map((v,k)=>i===k?Number(e.target.value):v))}>
        {a.crops.map((item,k)=><option value={k} key={item.label}>{item.label}</option>)}</select></label>
    </div>)}</div>
    <div className={styles.bar}><p aria-live="polite"><b>{ref}</b><br/>Design references only. Availability and fit need confirmation.</p>
    <a href={sample(true,ref)}>Request this combination <span aria-hidden>→</span></a></div>
  </section>
}

export function BasketballReference({assets}:{assets:readonly V8MediaAsset[]}) {
  const photos=[['full-set','Jersey and shorts'],['fabric','Mesh detail'],['collar','V-neck binding']].map(([stage,title])=>({stage,title,url:assets.find(a=>a.stage===stage&&a.kind==='image'&&a.verified)?.url}))
  if(photos.some(p=>!p.url))return null
  return <section className={styles.desk} id="specification" aria-labelledby="basket-spec">
    <div className={styles.top}><div><small>Finished sample · POXIOL-RP-001</small><h3 id="basket-spec">Specify a set from one sample</h3></div>
    <p>Inspect the black mesh and lime trim. To verify a reversible jersey, request photos of both playing sides.</p></div>
    <div className={styles.grid}>{photos.map(p=><a key={p.stage} className={styles.photo} href={'#basketball-sample-'+p.stage}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Same policy-cleared sample as the gallery. */}
      <img alt={p.title+' on sample POXIOL-RP-001'} src={p.url} loading="lazy" width="360" height="225"/>{p.title} ↗</a>)}</div>
    <div className={styles.bar}><p><b>Ask for measurements by size</b><br/>Check chest width, length and relaxed waistband in cm or inches. Verify fabric weight separately.</p>
    <a href={sample(false,'POXIOL-RP-001')}>Use this sample reference <span aria-hidden>→</span></a></div>
  </section>
}
