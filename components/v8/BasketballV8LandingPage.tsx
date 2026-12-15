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

export function BasketballV8LandingPage({data}: {data: SportsPageData}) {
  const coreSport = getCoreSport('basketball')
  const fullUrl = 'https://www.poxiol.com' + coreSport.canonicalPath
  const faqs = getPhase4BasketballFaqs(data.faqs)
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
          sampleDetails={['number', 'waistband'].every(stage => realProofMedia.some(photo => photo.stage === stage))}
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
