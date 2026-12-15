import {quoteBrief,type QuoteBrief} from './procurement-inquiry'

// Two same-origin tabs exchange a one-piece specification and a bulk estimate once. No contact data,
// tracking identifiers, stored drafts, or project details in URLs.
const ready='poxiol:review-sample-ready'
const transfer='poxiol:review-sample-item'
const received='poxiol:review-sample-loaded'
export function openSampleReview(value:unknown,notify:(message:string)=>void){
  const brief=quoteBrief(value)
  const fallback='Use “Copy sample notes manually” above. Open the blank sample form, enter 1 piece and paste the sample notes into Additional Details.'
  if(!brief||brief.quantity!==1||brief.unit!=='pieces')return
  const tab=window.open('/sample-order/#sample-request-form','_blank')
  if(!tab){notify('No new tab opened. '+fallback);return}
  notify('Opening your sample review in a new tab…')
  const origin=window.location.origin
  const close=()=>{window.removeEventListener('message',listen);window.clearTimeout(timer)}
  function listen(event:MessageEvent){
    if(event.origin!==origin||event.source!==tab||!tab)return
    try{
      if(tab.location.pathname!=='/sample-order/')return
      if(event.data===ready)tab.postMessage({type:transfer,brief},origin)
      if(event.data===received){close();notify('Review the sample in the new tab. Your quote stays here.')}
    }catch{close();notify(fallback)}
  }
  const timer=window.setTimeout(()=>{close();notify('Transfer not confirmed. '+fallback)},30000)
  window.addEventListener('message',listen)
  return close
}
export function listenForSampleReview(onReview:(b:QuoteBrief)=>void){
  if(window.location.pathname!=='/sample-order/'||window.location.hash!=='#sample-request-form')return
  const owner=window.opener as Window|null
  const origin=window.location.origin
  try{if(!owner||owner.closed||owner.location.origin!==origin||owner.location.pathname!=='/get-quote/')return}catch{return}
  function listen(event:MessageEvent){
    if(event.origin!==origin||!owner||event.source!==owner||event.data?.type!==transfer)return
    const draft=quoteBrief(event.data.brief)
    if(!draft||draft.quantity!==1||draft.unit!=='pieces'||!draft.summary.startsWith('Sample requested: 1 piece'))return
    window.removeEventListener('message',listen)
    onReview(draft)
    owner.postMessage(received,origin)
    window.opener=null
  }
  window.addEventListener('message',listen)
  owner.postMessage(ready,origin)
  return ()=>window.removeEventListener('message',listen)
}
