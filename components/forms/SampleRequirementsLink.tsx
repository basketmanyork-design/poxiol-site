'use client'

import {useState} from 'react'
import type {ProductLine} from '@/lib/procurement-inquiry'
import {sampleRequirementsLink} from '@/lib/sample-requirements'

export function SampleRequirementsLink({products}: {products: ProductLine[]}) {
  const {href, product, list} = sampleRequirementsLink(products)
  const [feedback, setFeedback] = useState({list:'', message:''})
  async function copyProducts() {
    try {
      await navigator.clipboard.writeText(list)
      setFeedback({list, message:'Copied. Paste the list into your question in the new tab.'})
    } catch {
      setFeedback({list, message:'Select and copy the product list above, then paste it into your question.'})
    }
  }
  return <aside className="mt-4 rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm leading-6 text-neutral-800 sm:col-span-2" data-clarity-mask="true">
    <p className="font-bold">No public profile yet, or unsure what to provide?</p>
    <p>Open a question in a new tab{product ? ' with ' + product + ' prefilled' : ''}. Keep this tab open to save your entries. No sample application will be sent.</p>
    {list && list !== product && <div className="mt-2">
      <p>To include all product details below, copy and paste them into your question.</p>
      <p className="mt-1 whitespace-pre-line break-words font-medium">{list}</p>
      <button type="button" className="min-h-11 font-bold underline underline-offset-4" onClick={copyProducts}>Copy product list</button>
      <p role="status">{feedback.list === list && feedback.message}</p>
    </div>}
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold text-green-800 underline underline-offset-4">Ask about sample requirements</a>
  </aside>
}
