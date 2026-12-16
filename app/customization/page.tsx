import type {Metadata} from 'next'
import Link from 'next/link'
import {CmsPageTemplate, metadataFromCmsPage} from '@/components/cms/PageTemplate'
import {SolutionCards} from '@/components/v8/SolutionCards'
import {FAQSection} from '@/components/v8/FAQSection'
import {getSitePage} from '@/lib/sanity/content'
import {repairSerpText} from '@/lib/seo/serp-overrides'
import {getV8Faqs} from '@/lib/v8/faqs'
import {cmsProductionMediaToV8Assets} from '@/lib/v8/media'
import {getV8ProductionAssetsForPage} from '@/lib/real-production/registry.ts'
import {MockupToFinished} from '@/components/v8/MockupToFinished'
import {ProductVisualizationSection} from '@/components/v8/ProductVisualizationSection'
import {getProductVisualization} from '@/lib/product-visualization/registry'

const customizationNextSteps = [
  {id: 'customization-mockup', title: 'Confirm the Design Direction', audience: 'Early design stage', description: 'Share the logo, colors and reference available for a project mockup.', href: '/free-mockup/', ctaLabel: 'Get Free Mockup'},
  {id: 'customization-manufacturing', title: 'Review Manufacturing', audience: 'Before production planning', description: 'See how confirmed artwork and project specifications move through production.', href: '/manufacturing/', ctaLabel: 'See Manufacturing'},
  {id: 'customization-quote', title: 'Request a Project Quote', audience: 'Defined purchasing project', description: 'Share quantity, deadline and customization requirements for a qualified project review.', href: '/get-quote/', ctaLabel: 'Get a Project Quote'},
] as const

const pageKey = 'customization'

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePage(pageKey)
  const metadata = metadataFromCmsPage(page)
  const repair = repairSerpText("/customization/", {
    title: typeof metadata.title === "string" ? metadata.title : undefined,
    description: metadata.description ?? undefined,
  })
  return {...metadata, ...repair}
}

export default async function Page() {
  const page = await getSitePage(pageKey)
  const faqs = getV8Faqs({pageId: 'customization'})
  const realProofMedia = [
    ...cmsProductionMediaToV8Assets(page.productionMedia),
    ...getV8ProductionAssetsForPage('customization'),
  ]
  const customizationVisualization = getProductVisualization('PV-CUSTOM-001')
  return <CmsPageTemplate page={page} beforeFooterSlot={<><ProductVisualizationSection assets={[customizationVisualization]} page="/customization/" eyebrow="Customization Visualization" title="From Mockup to Finished Presentation" description="Review the approved POXIOL visualization of a design concept moving from mockup to finished presentation." layout="single" />
    <aside className="border-y border-white/10 bg-[#101010] px-5 py-8 text-white md:px-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-black uppercase">Adding player names and numbers?</h2>
          <p className="mt-1 leading-7 text-neutral-300">See how to match a roster entry to a jersey mockup and mark sponsor positions.</p>
        </div>
        <Link href="/customization/logo-name-number/" className="shrink-0 font-bold text-[#B6FF00] underline underline-offset-4 hover:text-white">Check logos, names and numbers</Link>
      </div>
    </aside>
    <MockupToFinished assets={realProofMedia} /><SolutionCards items={customizationNextSteps} eyebrow="Next Step" title="Move from Design to Production" description="Choose the next step that matches the current project stage." /><FAQSection faqs={faqs} title="Customization Project Questions" /></>} />
}
