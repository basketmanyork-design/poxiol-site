'use client'
import {useState} from 'react'
import {reviews} from '@/lib/factory-review'
import {contextualInquiryHref} from '@/lib/inquiry-context'

export function FactoryReview({mode}:{mode:keyof typeof reviews}) {
  const {source,product,title,answer,topics,link,linkText}=reviews[mode]
  const [selected,setSelected]=useState<string[]>([])
  const Heading = mode==='documents' ? 'h2' : 'h3'
  const href = contextualInquiryHref('/contact/', {source,product,review:selected.join(',')})
  return <section id="factory-check" aria-labelledby="factory-title" className="mx-auto mt-8 max-w-7xl scroll-mt-28 rounded-3xl bg-neutral-950 p-5 text-left text-white sm:p-8 lg:p-10">
    <p className="text-xs font-black uppercase tracking-[.16em] text-[#B6FF00]">Factory review</p>
    <Heading id="factory-title" className="mt-3 text-2xl font-black leading-tight tracking-tight md:text-3xl">{title}</Heading>
    <p className="mt-3 max-w-3xl leading-7 text-neutral-300">{answer}</p>
    <fieldset className="mt-6 min-w-0">
      <legend className="text-sm font-bold">Which questions should the factory answer?</legend>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {topics.map(([key,label,text])=><label key={key} className="cursor-pointer rounded-2xl border border-white/20 p-4 has-[:checked]:border-[#B6FF00] has-[:checked]:bg-lime-300/10">
          <span className="flex items-center gap-3 font-bold"><input type="checkbox" checked={selected.includes(key)} className="h-5 w-5 shrink-0 accent-[#B6FF00]" onChange={e=>setSelected(e.target.checked ? [...selected,key] : selected.filter(k=>k!==key))}/>{label}</span>
          <span className="mt-2 block text-sm leading-6 text-neutral-300">{text}</span>
        </label>)}
      </div>
    </fieldset>
    <p className="mt-5 text-sm leading-6 text-neutral-300" aria-live="polite">{selected.length ? selected.length+' selected. ' : ''}Only the selected questions carry over. Edit them before sending. No files or worksheet entries are attached.</p>
    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
      {selected.length ? <a href={href} data-review={mode} className="inline-flex min-h-12 items-center rounded-full bg-[#B6FF00] px-5 py-3 text-sm font-black text-black">Review questions in inquiry →</a> : <a href={href} className="inline-flex min-h-12 items-center rounded-full bg-[#B6FF00] px-5 py-3 text-sm font-black text-black">Ask my own question →</a>}
      {selected.length>0 && <button type="button" className="min-h-11 underline underline-offset-4" onClick={()=>setSelected([])}>Clear selection</button>}
      <a href={link} className="inline-flex min-h-11 items-center text-sm font-bold text-[#B6FF00] underline underline-offset-4">{linkText}</a>
    </div>
  </section>
}
