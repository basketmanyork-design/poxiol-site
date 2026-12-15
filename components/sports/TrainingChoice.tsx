'use client'

import {useInquiryContext} from '@/components/useInquiryContext'
import {googleAdsAttributionQuery} from '@/lib/google-ads-attribution'

export function TrainingChoice() {
  const context = useInquiryContext()
  const warm = context.product === 'Warm-Up Wear'
  // A full navigation also resets the selection when only the query changes.
  const path = '/products/training-wear/'
  const query = googleAdsAttributionQuery(context.adsAttribution)
  if (!warm) query.set('product', 'Warm-Up Wear')
  const href = query.size ? path + '?' + query : path
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 text-sm">
      <strong className="text-[#B6FF00]" aria-live="polite">Selected: {context.product}</strong>
      <a href={href} rel="nofollow" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">
        {warm ? 'Switch to Training Sets' : 'Switch to Warm-Up Wear'}
      </a>
    </div>
  )
}
