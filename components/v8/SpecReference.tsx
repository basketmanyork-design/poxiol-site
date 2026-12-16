import {contextualInquiryHref} from '@/lib/inquiry-context'
import type {V8MediaAsset} from '@/lib/v8/types'
import styles from './SpecReference.module.css'

const sample = contextualInquiryHref('/sample-order/', {
  product: 'Basketball Uniforms', sport: 'Basketball',
  source: '/products/basketball-uniforms/', style: 'POXIOL-RP-001',
})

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
    <a href={sample}>Use this sample reference <span aria-hidden>→</span></a></div>
  </section>
}
