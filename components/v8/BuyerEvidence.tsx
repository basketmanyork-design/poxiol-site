import Image from 'next/image'
import {wholesaleKitGuide} from '@/lib/inquiry-entries'
import type {V8MediaAsset} from '@/lib/v8/types'

// Keep the example reproducible. Only the fixed guide and catalogue values
// belong in this link, never a buyer's worksheet, roster or page query.
const {source,product,sport} = wholesaleKitGuide
const worksheetHref = '/get-quote/?' + new URLSearchParams({
  planner:'soccer', example:'two-kits', product, sport, source,
}) + '#kit-planner'

type EvidenceMode = 'soccer' | 'basketball' | 'label' | 'wholesale' | 'oem'

type Guide = {
  question: string
  answer: string
  fields: readonly (readonly [string, string])[]
  link: [string, string]
}

// Buyer questions only. Charges and quantities must be confirmed on each quote.
const quoteChecks: Record<EvidenceMode,string> = {
  soccer: 'Can youth and adult sizes share one order? Ask for a sample in a specified size with your authorised crest before you confirm the full size run.',
  wholesale: 'Ask which quantities qualify for each price break. Request a separate breakdown for delivery to your destination and any import charges excluded from the quote. Add garment, print, setup and shipping charges on the same currency and delivery terms. Divide this subtotal by 12 players to compare the offers per player. Keep any unquoted costs open.',
  basketball: 'If the reverse print changes, ask whether a revised sample costs extra. Request photos of both playing sides before arranging sample dispatch.',
  label: 'Ask whether each logo is charged once per order or on every piece, and whether any sample fee can be credited against the bulk order.',
  oem: 'Ask for the minimum by design and colour, then compare the same specification at two order quantities. Keep setup and repeat charges separate.',
}

const guidance: Record<EvidenceMode, Guide> = {
  soccer: {
    question: 'Can one club order cover several squads?',
    answer: 'Give your soccer jersey supplier a row for each squad and colour. Keep shared garments in their own row so they only count once. Ask which rows can be combined for minimum quantities.',
    fields: [
      ['Squad', 'Separate youth and adult sizes. Give each sponsor layout its own reference.'],
      ['Keeper', 'List the keeper shirt colour, sleeve and number. Mark any shared shorts or socks.'],
      ['Top-up', 'Identify the previous design and list only the replacement pieces by size.'],
    ],
    link: ['/resources/custom-soccer-kits-wholesale-guide/#buyer-evidence', 'See a worked kit count'],
  },
  wholesale: {
    question: 'How many pieces go into two match kits?',
    answer: 'Worked example for 12 outfield players. Each needs two shirts, one pair of shorts shared across both colours and two pairs of socks. Send each supplier the same breakdown.',
    fields: [
      ['24 shirts', '12 home and 12 away. List sponsor printing for each colour.'],
      ['12 pairs of shorts', 'One pair per player. A second colour would add another 12 pairs.'],
      ['24 pairs of socks', '12 pairs in each colour. List sizes separately from shirt sizes.'],
    ],
    link: ['/products/soccer-jerseys/#order-planning', 'Plan your own soccer kits'],
  },
  basketball: {
    question: 'What should a reversible sample prove?',
    answer: 'Ask for the same jersey turned inside out, with a number visible on each playing side. Front and back views alone cannot confirm a reversible build. Check the shorts separately.',
    fields: [
      ['Jersey', 'Check number contrast on each colour and look for print showing through.'],
      ['Shorts', 'Specify which side carries a number and whether the shorts also reverse.'],
    ],
    link: ['/guides/basketball-uniform-size-guide/', 'Check jersey and shorts measurements'],
  },
  label: {
    question: 'How do I check a packed sample before a retail run?',
    answer: 'Choose two neighbouring sizes in the same colour. Ask for a photo of each garment with its size mark, hangtag and bag label visible together. Check each set against a separate row in your stock list.',
    fields: [
      ['Garment', 'Measure both samples at the same point, such as the chest on a jersey. Check each measurement against your size chart.'],
      ['Hangtag', 'Check that the style, colour and size match the garment the tag is attached to.'],
      ['Bag', 'Scan each barcode. If it identifies the other size, request a corrected pack before approval.'],
    ],
    link: ['/resources/private-label-teamwear-launch-checklist/', 'Review the launch checklist'],
  },
  oem: {
    question: 'Which version should your manufacturer repeat?',
    answer: 'Keep a dated approval record for each colourway. If only the sponsor changes, mark that change on the artwork and list the areas that should stay the same.',
    fields: [
      ['Keep', 'Identify the approved pattern, size chart and collar by revision.'],
      ['Change', 'Attach the new sponsor artwork with its position and dimensions.'],
      ['Check', 'Ask for the updated layout on the smallest shirt and confirm whether a new sample is needed.'],
    ],
    link: ['/private-label-teamwear/#buyer-evidence', 'Check labels on a packed sample'],
  },
}

// The parent supplies only policy-approved assets for this finished sample.
function SampleDetails({assets}: {assets: readonly V8MediaAsset[]}) {
  const observations = [
    ['number', 'Number print', 'White 23 on black mesh. Check the edge of each digit.'],
    ['waistband', 'Waistband', 'Gathered lime waistband. Compare its width with your specification.'],
  ] as const
  const photos = observations.map(([stage]) => assets.find(photo => photo.verified && photo.kind === 'image' && photo.stage === stage))
  if (photos.some(photo => !photo)) return null
  return (
    <div className="mt-5">
      <p className="text-sm font-bold">Details from one finished sample</p>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {observations.map(([stage, label, note], i) => (
          <a key={stage} href={'#basketball-sample-' + stage} className="group flex items-center gap-4 focus-visible:outline-offset-4">
            <Image src={photos[i]!.url} width={96} height={96} alt="" className="h-20 w-20 shrink-0 bg-white object-cover md:h-24 md:w-24" />
            <span className="text-sm leading-6 text-neutral-700">
              <span className="block font-bold text-neutral-950 underline underline-offset-4 group-hover:decoration-2">{label}</span>
              {note}
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}

export function BuyerEvidence({mode, assets = []}: {mode: EvidenceMode; assets?: readonly V8MediaAsset[]}) {
  const info = guidance[mode]
  const dark = mode === 'wholesale' || mode === 'oem'
  const Heading = dark ? 'h2' : 'h3'
  return (
    <section id="buyer-evidence" aria-labelledby="buyer-evidence-title" className={'mx-auto mt-7 max-w-7xl scroll-mt-32 border-t pt-6 ' + (dark ? 'border-white/20 text-white' : 'border-neutral-300 text-neutral-950')}>
      <div className="grid gap-3 lg:grid-cols-[2fr_3fr] lg:gap-10">
        <Heading id="buyer-evidence-title" className="text-balance text-2xl font-black leading-tight tracking-tight">{info.question}</Heading>
        <p className={'leading-7 ' + (dark ? 'text-neutral-200' : 'text-neutral-700')}>{info.answer}</p>
      </div>
      <dl className={'mt-5 grid gap-x-8 gap-y-3 ' + (info.fields.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3')}>
        {info.fields.map(([name, detail]) => (
          <div key={name} className={'border-l-2 pl-4 ' + (dark ? 'border-[#B6FF00]' : 'border-lime-600')}>
            <dt className="font-bold">{name}</dt>
            <dd className={'text-sm leading-6 ' + (dark ? 'text-neutral-300' : 'text-neutral-700')}>{detail}</dd>
          </div>
        ))}
      </dl>
      <p className={'mt-5 max-w-3xl text-sm leading-6 ' + (dark ? 'text-neutral-200' : 'text-neutral-700')}>
        <strong>Before you commit</strong> · {quoteChecks[mode]}
      </p>
      {mode === 'basketball' && <SampleDetails assets={assets} />}
      {mode === 'label' && <a href="#sample-costs" className="mr-6 mt-3 inline-flex min-h-11 items-center text-sm font-bold text-neutral-950 underline underline-offset-4 hover:decoration-2">Check costs for two sizes<span aria-hidden="true" className="ml-2">→</span></a>}
      {mode === 'wholesale' && <div><p className="mt-4 text-sm text-neutral-200">Edit the example, open “Compare supplier quotes” and select “Save pricing worksheet (.csv)”. Use the same quantities for each supplier and mark any excluded charges.</p><a className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#B6FF00] px-5 py-3 text-sm font-bold text-neutral-950" href={worksheetHref} rel="nofollow">Edit this 12-player example →</a></div>}
      <a href={info.link[0]} className={'mt-3 inline-flex min-h-11 items-center text-sm font-bold underline underline-offset-4 hover:decoration-2 ' + (dark ? 'text-[#B6FF00]' : 'text-neutral-950')}>{info.link[1]}<span aria-hidden="true" className="ml-2">→</span></a>
    </section>
  )
}
