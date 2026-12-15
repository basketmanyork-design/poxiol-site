import Link from 'next/link'
import InquiryLink from '@/components/InquiryLink'
import {PrimaryButton} from '@/components/ui'
import {getApprovedClaimWording} from '@/lib/governance/claims'
import {contextualInquiryHref} from '@/lib/inquiry-context'

const options = [
  ['Neck labels', 'Send authorized brand artwork, dimensions, label format and position. Check how the label sits against the collar on the sample.'],
  ['Size labels', 'Provide the size chart and youth or adult size codes. Match each code to the garment and the size shown on the bag.'],
  ['Care labels', 'Provide the required languages, care text, composition and country information for your market. Check the wording against the agreed fabric.'],
  ['Hangtags and barcodes', 'Send both sides of the tag, any brand story and the barcode for each style and size. Check the printed code against your item list.'],
  ['Packaging bags', 'Specify bag artwork, size stickers and whether to group pieces by team, size or style. Confirm quantities and packing instructions for each group.'],
] as const

export function PrivateLabelOptions() {
  return (
    <section id="label-options" tabIndex={-1} aria-labelledby="label-options-title" className="scroll-mt-32 bg-neutral-950 px-5 py-14 text-white md:px-10 md:py-20 xl:px-20">
      <div className="mx-auto grid max-w-7xl gap-9 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <p className="text-sm font-black uppercase tracking-widest text-[#B6FF00]">Private label options</p>
          <h2 id="label-options-title" className="mt-4 text-3xl font-black uppercase leading-tight md:text-4xl">What should I send for a private-label teamwear sample?</h2>
          <p className="mt-5 leading-7 text-neutral-200">Send the product, estimated quantities by style and artwork you have permission to use. Mark which labels and packaging you want to approve on the sample.</p>
          <p className="mt-4 leading-7 text-neutral-300">{getApprovedClaimWording("private-label-review")}</p>
          <div id="sample-costs" tabIndex={-1} className="mt-6 scroll-mt-32 border-l-2 border-[#B6FF00] pl-4">
            <h3 className="text-lg font-bold">Need two sizes to check the packaging?</h3>
            <p className="mt-2 leading-6 text-neutral-200">Name both sizes and one colour. Ask about costs for the second sample, custom labels, hangtags and bags. Request a separate estimate for international shipping.</p>
            <InquiryLink href="/contact/" className="mt-1 inline-flex min-h-11 items-center font-bold text-[#B6FF00] underline underline-offset-4">
              Ask about sample and packaging costs
            </InquiryLink>
          </div>
          <p className="mt-4 leading-7 text-neutral-300">Still deciding on fabric or fit? <Link className="font-bold text-[#B6FF00] underline underline-offset-4" href="/oem-odm/">Compare OEM and ODM development</Link>.</p>
        </div>
        <dl className="divide-y divide-white/20 border-y border-white/20">
          {options.map(([item, input]) => (
            <div key={item} className="grid gap-2 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="font-black leading-6 text-[#B6FF00]">{item}</dt>
              <dd className="leading-6 text-neutral-200">{input}</dd>
            </div>
          ))}
        </dl>
        <div id="reorders" tabIndex={-1} className="scroll-mt-32 lg:col-span-2">
          <h3 className="text-xl font-black uppercase">Sample approval and repeat orders</h3>
          <p className="mt-3 max-w-4xl leading-7 text-neutral-300">Confirm the minimum quantity and unit cost for each label, tag and bag. For each sample, scan the barcode and match the garment size to the hangtag and bag. Approve the sample and final artwork before bulk production.</p>
          <p className="mt-3 max-w-4xl leading-7 text-neutral-300">For a reorder, send the approved style reference, revised sizes, quantities and required delivery date. If materials, fit or labels change, check <Link className="font-bold text-[#B6FF00] underline underline-offset-4" href="/guides/sample-first-vs-bulk-teamwear-order/">when to request a new sample</Link>.</p>
          <PrimaryButton
            href={contextualInquiryHref('/get-quote/', {
              product: 'Private Label Teamwear',
              source: '/private-label-teamwear/',
            })}
            analyticsLocation="product_section"
            className="mt-6"
          >Request a Private Label Quote</PrimaryButton>
        </div>
      </div>
    </section>
  )
}
