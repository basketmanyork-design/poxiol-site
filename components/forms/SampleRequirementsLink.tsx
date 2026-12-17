'use client'

import {useState} from 'react'
import type {ProductLine} from '@/lib/procurement-inquiry'
import {hasInvalidEstimate,sampleRequirementsLink} from '@/lib/sample-requirements'

export function CopyProductList({list}: {list: string}) {
  const [feedback, setFeedback] = useState({list:'', message:''})
  async function copyProducts() {
    try {
      await navigator.clipboard.writeText(list)
      setFeedback({list, message:'Copied. Paste the list into your question in the new tab.'})
    } catch {
      setFeedback({list, message:'Select and copy the product list above, then paste it into your question.'})
    }
  }
  return <div className="mt-2 min-w-0" data-clarity-mask="true">
    <p>To share this list, copy it and paste it into your question.</p>
    <p className="mt-2 select-all whitespace-pre-line rounded-lg border border-neutral-200 bg-white p-3 font-medium [overflow-wrap:anywhere]">{list}</p>
    <button type="button" className="min-h-11 font-bold underline underline-offset-4" onClick={copyProducts}>Copy product list</button>
    <p role="status">{feedback.list === list && feedback.message}</p>
  </div>
}

export function SampleRequirementsLink({products}: {products: ProductLine[]}) {
  const [references, setReferences] = useState(false)
  const [estimates, setEstimates] = useState(false)
  const hasReferences = products.some(line => line.sampleStyle?.trim())
  const hasEstimates = products.some(line => line.bulk?.quantity)
  const {href, product, list} = sampleRequirementsLink(products, {
    includeReferences: references && hasReferences,
    includeBulk: estimates && hasEstimates,
  })
  return <aside className="mt-4 min-w-0 rounded-xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm leading-6 text-neutral-800 sm:col-span-2" data-clarity-mask="true">
    <p className="font-bold">No public profile yet, or unsure what to provide?</p>
    <p>Open a question in a new tab{product ? ' with ' + product + ' prefilled' : ''}. Keep this tab open to retain your entries. No sample application will be sent.</p>
    {list && (list !== product || hasReferences || hasEstimates) && <div className="mt-3 border-t border-neutral-200 pt-3">
      {(hasReferences || hasEstimates) && <fieldset>
        <legend className="font-semibold">Optional details for the copied list</legend>
        {hasReferences && <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={references} onChange={event=>setReferences(event.target.checked)} />
          Include sample references
        </label>}
        {hasEstimates && <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={estimates} onChange={event=>setEstimates(event.target.checked)} />
          Include estimated bulk quantities
        </label>}
      </fieldset>}
      {estimates && hasInvalidEstimate(products) && <p role="status" className="mb-2 font-semibold text-amber-900">An invalid estimate is missing from the list. Enter a whole number from 1 to 1,000,000 to include it.</p>}
      <CopyProductList list={list} />
    </div>}
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold text-green-800 underline underline-offset-4">Ask about sample requirements</a>
  </aside>
}
