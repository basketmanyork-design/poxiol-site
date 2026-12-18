import Link from 'next/link'
import Image from 'next/image'
import {getPublicProofAssets} from '@/lib/v8/media'
import {ContentViewTracker} from '@/components/analytics/ContentViewTracker'
import {QualifiedExplanationNotice} from '@/components/evidence/QualifiedExplanationNotice'
import {ProductGeoSections} from '@/components/sections/GeoV1Sections'
import {BreadcrumbSchema, FAQSchema, ServiceSchema} from '@/components/seo/GEOStructuredData'
import {Footer, Header} from '@/components/ui'
import {buildSportsProductGeoDetails} from '@/lib/geo-v1'
import type {SportsPageData} from '@/lib/sports-pages'
import {
  PHASE4_BASKETBALL,
  V8_PROCESSES,
  getPhase4BasketballFaqs,
} from '@/lib/v8'
import {BuyerProblems} from './BuyerProblems'
import {DesignJourney} from './DesignJourney'
import {FAQSection} from './FAQSection'
import {FinalCTA} from './FinalCTA'
import {ManufacturingTimeline} from './ManufacturingTimeline'
import {QualityControl} from './QualityControl'
import {SampleApproval} from './SampleApproval'
import {SolutionCards} from './SolutionCards'
import {V8Hero} from './V8Hero'
import {getV8ProductionAssetsForSample} from '@/lib/real-production/registry.ts'
import {RealProductGallery} from './RealProductGallery'
import {OrderPlanning} from './OrderPlanning'
import {MockupToFinished} from './MockupToFinished'
import {SampleInspectionProof} from './SampleInspectionProof'
import {QCProofGallery} from './QCProofGallery'
import {PackingProof} from './PackingProof'
import {BASKETBALL_VISUALIZATION_SEQUENCE, getProductVisualization} from '@/lib/product-visualization/registry.ts'
import {ProductVisualizationSection} from './ProductVisualizationSection'
import {getCoreSport, resolveCoreSportGeoDetails} from '@/lib/core-sports'
import {publicSectionDecision} from '@/lib/release/publication-policy'
import {contextualInquiryHref} from '@/lib/inquiry-context'
import type {V8Cta} from '@/lib/v8/types'
import {BuyerDecisionPanel} from '@/components/seo-growth/BuyerDecisionPanel'
import {SEO033_BASKETBALL_CONTENT} from '@/lib/seo-growth/seo-033-content'

const heroQuoteCta = {
  id: 'get-quote',
  label: 'Request a Basketball Quote',
  href: contextualInquiryHref('/get-quote/', {
    product: 'Basketball Uniforms',
    sport: 'Basketball',
    source: '/products/basketball-uniforms/',
  }),
  description: PHASE4_BASKETBALL.primaryCta.description,
} satisfies V8Cta

// Local supplier-selection questions. Kept in this file so the page's schema and
// visible FAQ list stay generated from one array.
const basketballSupplierFaqs = [
  {
    id: 'basketball-supplier-comparison-v8',
    question: 'How do I compare basketball uniform suppliers?',
    answer: 'Compare them on the same six points: whether they publish a unit price or build to a specification, what a sample actually proves, whether the fabric is stated with a measuring basis, how the roster of sizes, names and numbers is handled, what the reorder reuses, and what the quality check records. A supplier that answers all six in writing can be compared with another. One that answers three cannot.',
    pageIds: ['basketball'] as const,
  },
  {
    id: 'basketball-repeat-batch-v8',
    question: 'Can a second batch match the first exactly?',
    answer: 'It can match as closely as the approved reference allows. Colour, fabric and construction repeat reliably when the approved sample is kept sealed, the specification is recorded, and the same artwork is resupplied. Without a sealed reference the second batch is a new interpretation of a description, and small differences in print colour and hand feel are normal rather than a defect.',
    pageIds: ['basketball'] as const,
  },
]

export function BasketballV8LandingPage({data}: {data: SportsPageData}) {
  const coreSport = getCoreSport('basketball')
  const fullUrl = 'https://www.poxiol.com' + coreSport.canonicalPath
  // check-v8-phase4-pages.test.mts pins the four Phase 4 answers as the LAST
  // four entries, so the supplier-selection questions are inserted ahead of them
  // instead of being appended after the block.
  const phase4Faqs = getPhase4BasketballFaqs(data.faqs)
  const faqs = [
    ...phase4Faqs.slice(0, -4),
    ...basketballSupplierFaqs,
    ...phase4Faqs.slice(-4),
  ]
  const schemaFaqs = faqs.map(({question, answer}) => ({question, answer}))
  const geoDetails = resolveCoreSportGeoDetails('basketball', buildSportsProductGeoDetails(data))
  const realProofMedia = publicSectionDecision('basketball-sample-poxiol-rp-001') === 'EVIDENCE'
    ? getPublicProofAssets(getV8ProductionAssetsForSample('POXIOL-RP-001'))
    : []
  const sampleLinks = [
    {stage: 'full-set', label: 'Full set'},
    {stage: 'fabric', label: 'Mesh'},
    {stage: 'collar', label: 'V-neck'},
  ].flatMap(({stage, label}) => {
    const photo = realProofMedia.find(item => item.stage === stage && item.kind === 'image')
    return photo ? [{photo, label}] : []
  })
  const planningDecision = publicSectionDecision('solutions-planning')

  return (
    <main className="bg-white text-neutral-950">
      <ContentViewTracker event="product_category_view" params={{product_category: coreSport.canonicalPath, sport: coreSport.id}} />
      <BreadcrumbSchema items={[
        {name: 'Home', url: 'https://www.poxiol.com/'},
        {name: 'Products', url: 'https://www.poxiol.com/products/'},
        {name: coreSport.hero.title, url: fullUrl},
      ]} />
      <ServiceSchema name="Custom Basketball Uniform Manufacturing" description={coreSport.seoDescription} url={fullUrl} />
      <FAQSchema faqs={schemaFaqs} />
      <Header />
      <V8Hero config={coreSport.hero} visualization={getProductVisualization('PV-BASK-001')} visualizationPage="/products/basketball-uniforms/" primary={heroQuoteCta} secondary={PHASE4_BASKETBALL.secondaryCta}>
        {sampleLinks.length > 0 && (
          <nav aria-label="Finished basketball sample photos" className="mt-3 sm:mt-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-neutral-300">Finished sample photos</p>
            <div className="flex flex-wrap gap-2 sm:gap-4">
              {sampleLinks.map(({photo, label}) => (
                <a key={photo.id} href={'#basketball-sample-' + photo.stage} className="inline-flex min-h-12 items-center gap-2 rounded-lg text-sm font-bold hover:text-[#B6FF00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B6FF00]">
                  <Image src={photo.url} alt="" width={48} height={48} className={'h-10 w-10 rounded-lg bg-white sm:h-12 sm:w-12 ' + (photo.stage === 'full-set' ? 'object-contain' : 'object-cover')} />
                  {label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </V8Hero>

      {planningDecision !== 'WITHHELD' && (
        <OrderPlanning
          mode="basketball"
          sampleDetails={realProofMedia}
        />
      )}
      <BuyerDecisionPanel content={SEO033_BASKETBALL_CONTENT} />

      <ProductGeoSections details={geoDetails} orderGuide />

      {planningDecision === 'QUALIFIED_EXPLANATION' ? (
        <section className="bg-white px-5 pb-6 md:px-10 xl:px-20" aria-label="Planning content limitation">
          <div className="mx-auto max-w-7xl"><QualifiedExplanationNotice /></div>
        </section>
      ) : null}

      <SolutionCards
        items={coreSport.productCards}
        headingId="basketball-core-product-system-title"
        eyebrow="Basketball Product System"
        title={coreSport.productSummaryTitle}
        description="Review the complete basketball product scope before design and sample approval."
      />

      <RealProductGallery
        id="basketball-sample"
        assets={realProofMedia}
        eyebrow="Finished Sample Photos"
        title="Inspect the Jersey and Shorts"
        description="These photos show one finished basketball sample. Check the mesh, V-neck, number placement and waistband. For a reversible design, request a sample showing both playing sides."
      />

      <ProductVisualizationSection
        assets={BASKETBALL_VISUALIZATION_SEQUENCE}
        page="/products/basketball-uniforms/"
        eyebrow="Basketball Product Visualization"
        title="Review the Uniform from Full Set to Product Details"
        description="These approved product visualizations present the same POXIOL basketball concept from the full set through garment and material details."
        layout="walkthrough"
      />

      <BuyerProblems
        items={PHASE4_BASKETBALL.problems}
        title="Common Basketball Uniform Ordering Challenges"
        description="Confirm roster, sizing, artwork and approval requirements before production begins."
      />

      <SolutionCards
        items={PHASE4_BASKETBALL.customization}
        headingId="basketball-customization-title"
        eyebrow="Customization"
        title="Basketball Uniform Customization"
        description="Plan the team identity, roster details, uniform format and buyer-specific branding requirements."
      />

      <DesignJourney
        steps={V8_PROCESSES.journey}
        title="From Basketball Design to Shipment"
        description="Follow the approved workflow from the first idea through mockup, sample, production, quality control and shipment."
      />

      {realProofMedia.some(item => item.stage === 'mockup') && <MockupToFinished assets={realProofMedia} />}

      <SampleApproval
        steps={PHASE4_BASKETBALL.sampleSteps}
        title="Approve the Sample Before Bulk Production"
        description="Confirm the agreed basketball uniform specification before the bulk production plan proceeds."
      />

      <SampleInspectionProof assets={realProofMedia} />

      <ManufacturingTimeline
        steps={V8_PROCESSES.manufacturing}
        title="Basketball Uniform Production Process"
        description="Approved artwork, material, sizing and construction requirements guide the production workflow."
      />

      <QualityControl
        steps={V8_PROCESSES.qualityControl}
        title="Basketball Uniform Quality Checks"
        description="Checks are based on the roster, artwork, sizing and product details confirmed for the project."
      />

      <QCProofGallery assets={realProofMedia} />

      <PackingProof assets={realProofMedia} />

      <SolutionCards
        items={PHASE4_BASKETBALL.authorityLinks}
        headingId="basketball-authority-links-title"
        eyebrow="Production Confidence"
        title="Review Manufacturing, Quality Control and Sample Approval"
        description="Continue to the dedicated process pages before sending the final project requirements."
      />

      <section className="bg-neutral-950 px-5 py-20 text-white md:px-10 xl:px-20" aria-labelledby="basketball-supplier-comparison-title">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#B6FF00]">Supplier Selection</p>
          <h2 id="basketball-supplier-comparison-title" className="mt-4 text-3xl font-black uppercase tracking-tight md:text-4xl">
            How to compare basketball uniform suppliers
          </h2>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-neutral-300">
            Most quotations are not comparable, because each supplier answers a different set of questions. The six below are the ones that decide whether two offers describe the same garment.
          </p>
          <div className="mt-10 overflow-x-auto rounded-3xl border border-white/10 bg-white/[0.03]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.04]">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#B6FF00]">Dimension</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#B6FF00]">What to ask</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#B6FF00]">What a weak answer looks like</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-300">
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Pricing basis</td>
                  <td className="px-6 py-5">Is the price a published unit rate, or is it built from the specification, quantity and decoration for this project?</td>
                  <td className="px-6 py-5">One number with no statement of what it covers, or what would change it.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">What the sample proves</td>
                  <td className="px-6 py-5">Whether the sample is the actual fabric, print and construction of the bulk order, or a representative garment built separately.</td>
                  <td className="px-6 py-5">A photograph described as a sample, or a sample offered only after the order is placed.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Fabric specification</td>
                  <td className="px-6 py-5">Is the fabric named with construction and a measuring basis, and can a card be sent before the order?</td>
                  <td className="px-6 py-5">A trade name alone, or a specification that changes when you ask what it is measured on.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Roster handling</td>
                  <td className="px-6 py-5">Who reconciles sizes, names and numbers against the roster, and when is that reconciliation signed off?</td>
                  <td className="px-6 py-5">A size list accepted as final without any cross-check against the roster.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Reorder continuity</td>
                  <td className="px-6 py-5">What is kept from this order, and what will be reused as-is next season?</td>
                  <td className="px-6 py-5">&ldquo;Send us the design again&rdquo; — which means nothing is kept.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Quality records</td>
                  <td className="px-6 py-5">Are the inspection criteria written down before production, and is the result recorded per batch?</td>
                  <td className="px-6 py-5">A general promise of quality control with no criteria and no record.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="bg-neutral-900 px-5 py-20 text-white md:px-10 xl:px-20" aria-labelledby="basketball-buying-mistakes-title">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#B6FF00]">Buying Mistakes</p>
          <h2 id="basketball-buying-mistakes-title" className="mt-4 text-3xl font-black uppercase tracking-tight md:text-4xl">
            Basketball uniform buying mistakes
          </h2>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-neutral-300">
            Five mistakes account for most of the disputes in this category. None of them is a manufacturing fault, and all of them are decided before the first cut.
          </p>
          <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Approving a size chart that is not a fit", body: "A measurement table is not a fit. Two garments can match every number in a chart and still feel different on a player, because the numbers describe the body rather than how the cloth hangs. Approve fit on a worn sample." },
              { title: "Sending the roster after the artwork is locked", body: "Names and numbers are printed, not embroidered on afterwards. A roster that arrives late forces either a reprint or a colour-matched patch, and both are visible on a finished jersey." },
              { title: "Treating reversible as two prints of the same design", body: "A reversible jersey carries two playable sides. Contrast, show-through on the lighter side and number placement have to be judged with both sides printed, not one side plus a promise." },
              { title: "Buying on unit price alone", body: "A lower unit price with an unspecified fabric and no written inspection criteria is not a cheaper order. It is an order where the difference will appear after delivery, when nothing can be corrected." },
              { title: "No recorded approval", body: "An approval given in a chat message is not an approval that can be checked six months later. What was approved, on which piece, and on what date is the record that makes the next order repeatable." },
            ].map((item) => (
              <li key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-7">
                <h3 className="text-lg font-black text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-neutral-300">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FAQSection faqs={faqs} schema={false} title="Custom Basketball Uniform Questions" />

      <section className="bg-neutral-950 px-5 py-20 text-white md:px-10 xl:px-20" aria-labelledby="basketball-buying-guide-title">
        <div className="mx-auto max-w-7xl rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 md:p-12">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-[#B6FF00]">BASKETBALL BUYING GUIDE</p>
          <h2 id="basketball-buying-guide-title" className="mt-4 text-3xl font-black uppercase tracking-tight md:text-4xl">
            Plan Your Basketball Uniform Order
          </h2>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-neutral-300">
            Compare fabric, fit, printing, size mix, samples and quality-control checkpoints before you send the final roster and quantity.
          </p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-neutral-300">
            Planning for a Melbourne club, school or distributor?{' '}
            <Link href="/custom-basketball-jerseys-melbourne/" className="font-black text-[#B6FF00] underline underline-offset-4 hover:text-white">
              Review the Melbourne basketball jersey project brief →
            </Link>
          </p>
          <Link
            href="/guides/how-to-order-custom-basketball-uniforms/"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[#B6FF00] px-6 py-3 text-sm font-black text-neutral-950 transition hover:bg-white"
          >
            Read the Custom Basketball Uniform Buying Guide →
          </Link>
        </div>
      </section>

      <FinalCTA
        title="Ready to Build Your Basketball Uniforms?"
        description="Share the logo, colors, roster, size breakdown, quantity and target date for design and production review."
        primary={PHASE4_BASKETBALL.primaryCta}
        secondary={PHASE4_BASKETBALL.secondaryCta}
      />
      <Footer />
    </main>
  )
}
