'use client'

import {contextualInquiryHref} from '@/lib/inquiry-context'
import {useInquiryContext} from '@/components/useInquiryContext'
import {entryMode, type Mode} from '@/lib/kit-planner'

// Preserve the same validated source, catalogue and campaign fields as the direct quote.
// The planner is a different anchor. Never append arbitrary query text from a visitor.
export function PlannerLink({mode, children}: {mode: Mode; children: string}) {
  const context = useInquiryContext()
  const quote = new URL(contextualInquiryHref('/get-quote/', context), 'https://www.poxiol.com')
  const targetMode = entryMode(mode, context.product)
  quote.searchParams.set('planner', targetMode)
  const href = quote.pathname + quote.search + '#kit-planner'
  return (
    <a href={href} rel="nofollow" className={
      'inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-5 py-3 text-center text-sm font-extrabold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950 ' +
      (mode === 'reorder' ? 'border border-neutral-400 hover:border-black hover:bg-white' : 'bg-neutral-950 text-white hover:bg-neutral-800')
    }>
      {mode === 'training' && targetMode === 'teamwear' ? 'Plan warm-up wear' : children}
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke={mode === 'reorder' ? 'currentColor' : '#B6FF00'} strokeWidth="2" className="shrink-0">
        <path d="M2 10H17M10 3L17 10L10 17" />
      </svg>
    </a>
  )
}
