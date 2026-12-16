import {FactoryReview} from '@/components/v8/FactoryReview'
import {SampleMeasurements} from './SampleMeasurements'

const checks = [
  ['Fit and dimensions', 'A size chart with measurement points and agreed tolerances', 'Compare the same garment size laid flat. Check the chest, body length and waistband against the same measurement points.'],
  ['Artwork and numbers', 'The approved artwork version and a placement diagram for each side', 'Check the print against seam positions. For a reversible jersey, review both colours and the number on each side.'],
  ['Packing and quantities', 'A packing list by style, size and destination', 'Match a garment label to its bag and carton code. Reconcile the size totals against the order before shipment.'],
] as const

export function SampleReview() {
  return (
    <section id="sample-review" aria-labelledby="sample-review-title" className="scroll-mt-32 border-y border-neutral-200 bg-[#F4F6EF] px-5 py-12 md:px-10 md:py-16 xl:px-20">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-black uppercase tracking-[0.14em] text-lime-800">Buyer checklist</p>
        <h2 id="sample-review-title" className="mt-3 text-3xl font-black tracking-tight md:text-4xl">What to check before signing off</h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-neutral-700">Agree on the records you need for your project. Keep the sample reference, revision date and open questions together so the next review uses the same specification.</p>
        <dl className="mt-8 divide-y divide-neutral-300 border-y border-neutral-300">
          {checks.map(([title,reference,review])=>(
            <div key={title} className="grid gap-4 py-6 md:grid-cols-[1fr_1.3fr_1.75fr] md:gap-8">
              <dt className="text-xl font-black">{title}</dt>
              <dd><strong className="block text-sm">Have ready</strong><span className="mt-1 block leading-7 text-neutral-700">{reference}</span></dd>
              <dd><strong className="block text-sm">Review</strong><span className="mt-1 block leading-7 text-neutral-700">{review}</span></dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap gap-x-7 text-sm font-bold underline-offset-4">
          <a className="inline-flex min-h-11 items-center underline" href="/guides/basketball-uniform-size-guide/">Check size measurements</a>
          <a className="inline-flex min-h-11 items-center underline" href="/guides/sample-first-vs-bulk-teamwear-order/">Compare sample and bulk orders</a>
          <a className="inline-flex min-h-11 items-center underline" href="/products/basketball-uniforms/#buyer-evidence">See print and waistband details on a basketball sample</a>
        </div>
        <SampleMeasurements />
        <FactoryReview mode="measurement" />
      </div>
    </section>
  )
}
