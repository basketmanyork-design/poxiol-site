import {FactoryReview} from '@/components/v8/FactoryReview'
import {BasketballReference} from './SpecReference'
import {PackMatch} from './PackMatch'
import {BuyerEvidence} from './BuyerEvidence'
import type {V8MediaAsset} from '@/lib/v8/types'
import type {Mode} from '@/lib/kit-planner'
import {PlannerLink} from './PlannerLink'

const journeys = {
  soccer: {
    audience: 'Distributors & clubs',
    title: 'Wholesale soccer kits by squad',
    advice: 'Ask your soccer jersey supplier for separate totals for outfield players and goalkeepers. Count home and away kits separately. For a mid-season reorder, list only the changes against the approved design.',
    action: 'Plan a soccer kit',
    reference: '/resources/custom-soccer-kits-wholesale-guide/',
    referenceText: 'Compare kit costs per player',
  },
  basketball: {
    audience: 'Youth leagues & clubs',
    title: 'Reversible basketball uniforms',
    advice: 'Count a reversible jersey as one garment. Match each youth league player to a jersey size and a shorts size. Specify whether the shorts also reverse, then check both colours and each player number on the sample.',
    action: 'Plan a basketball set',
    reference: '/guides/reversible-vs-single-layer-basketball-uniforms/',
    referenceText: 'Compare jersey construction',
  },
  training: {
    audience: 'Team & staff orders',
    title: 'Training tops or warm-up sets?',
    advice: 'Count practice tops by size. For a warm-up set, pair each jacket with the correct pants size. List extra layers for coaches separately so the quote distinguishes complete sets from individual pieces.',
    action: 'Plan training wear',
    reference: '/quality-control-process/#sample-review',
    referenceText: 'Check the sample fit',
  },
  label: {
    audience: 'Sportswear brands',
    title: 'Private label soccer jerseys',
    advice: 'Brief your soccer jersey manufacturer on the neck label, hangtag and bag for each style. Match the size label and barcode to the same stock code on a packed sample before approving the full range.',
    action: 'Plan labels and packaging',
    reference: '/oem-soccer-apparel-manufacturer/',
    referenceText: 'Review soccer OEM requirements',
  },
  teamwear: {
    audience: 'Retailers & distributors',
    title: 'Multi-sport teamwear orders',
    advice: 'Keep retail stock separate from personalised team orders. Group quantities by sport, colour and size, then flag which items share branding. For a repeat order, note which styles need fresh approval.',
    action: 'Plan a teamwear order',
    reference: '/private-label-teamwear/#label-options',
    referenceText: 'Review retail packaging',
  },
} satisfies Record<Exclude<Mode, 'reorder'>, Record<'audience' | 'title' | 'advice' | 'action' | 'reference' | 'referenceText', string>>

const referenceStyle = 'inline-flex min-h-11 items-center text-sm font-bold text-neutral-950 underline decoration-neutral-400 underline-offset-4 hover:decoration-black'

export function OrderPlanning({mode, sampleDetails}: {mode: keyof typeof journeys; sampleDetails?: readonly V8MediaAsset[]}) {
  const journey = journeys[mode]
  return (
    <section id="order-planning" aria-labelledby="order-planning-title" className="scroll-mt-32 border-b border-neutral-200 bg-[#F4F6EF] px-5 py-8 text-left text-neutral-950 md:px-10 md:py-10 xl:px-20">
      <div className="mx-auto grid max-w-7xl items-center gap-5 lg:grid-cols-[1fr_1.65fr_auto] lg:gap-9">
        <div>
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em]">
            <span aria-hidden="true" className="h-3 w-3 shrink-0 bg-[#B6FF00]" />
            {journey.audience}
          </p>
          <h2 id="order-planning-title" className="mt-3 text-2xl font-black leading-tight tracking-tight md:text-3xl">{journey.title}</h2>
        </div>
        <div className="max-w-2xl">
          <p className="text-base leading-7 text-neutral-700">{journey.advice}</p>
          {mode === 'soccer' && <p className="mt-2 text-sm leading-6 text-neutral-700">Use the 12-player worksheet to compare shirts, shared shorts, socks and printing on the same basis.</p>}
        </div>
        <div className="flex flex-col gap-1 sm:items-start lg:items-stretch">
          <PlannerLink mode={mode}>{journey.action}</PlannerLink>
          {mode === 'soccer' ? <PlannerLink mode="reorder">Plan a reorder</PlannerLink> : null}
          <a className={referenceStyle + ' justify-center text-center'} href={journey.reference}>{journey.referenceText}</a>
        </div>
      </div>
      {mode === 'basketball' && <BasketballReference assets={sampleDetails || []} />}
      {mode === 'label' && <PackMatch />}
        {mode === 'label' && <FactoryReview mode="packing" />}
      {(mode === 'soccer' || mode === 'basketball' || mode === 'label') && (
        <BuyerEvidence mode={mode} assets={sampleDetails} />
      )}
    </section>
  )
}
