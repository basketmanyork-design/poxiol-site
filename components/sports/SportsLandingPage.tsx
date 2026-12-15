import InquiryLink from "@/components/InquiryLink";
import {QualifiedExplanationNotice} from '@/components/evidence/QualifiedExplanationNotice';
import type { SportsPageData } from "@/lib/sports-pages";
import { Header, Footer, PrimaryButton, SecondaryButton, SectionHeading, freeMockupHref, getQuoteHref } from "@/components/ui";
import { FAQSchema, BreadcrumbSchema, ServiceSchema } from "@/components/seo/GEOStructuredData";
import { ContentViewTracker } from "@/components/analytics/ContentViewTracker";
import { ProductGeoSections } from "@/components/sections/GeoV1Sections";
import { buildSportsProductGeoDetails, resolveSportsFaqs } from "@/lib/geo-v1";
import {publicSectionDecision} from '@/lib/release/publication-policy';
import {sportsPageSectionCopy} from '@/lib/sports-page-copy';
import {contextualInquiryHref} from '@/lib/inquiry-context';
import {OrderPlanning} from '@/components/v8/OrderPlanning';
import {TrainingChoice} from './TrainingChoice';

function titleCaseKeyword(keyword: string) {
  return keyword.replace(/^custom\s+/i, "").replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function SportsLandingPage({ data }: { data: SportsPageData }) {
  const productLabel = titleCaseKeyword(data.primaryKeyword);
  const sectionCopy = sportsPageSectionCopy(productLabel);
  const baseUrl = "https://www.poxiol.com";
  const fullUrl = `${baseUrl}/${data.slug}/`;
  const compactHero = data.slug === 'products/training-wear';
  // Leave the shared training category to InquiryLink. It supplies the SSR
  // default and preserves the selected warm-up range after hydration.
  const inquiry = {product: compactHero ? undefined : productLabel, source: `/${data.slug}/`};
  const productInquiryHref = contextualInquiryHref('/get-quote/', inquiry);
  const mockup = compactHero ? contextualInquiryHref('/free-mockup/', inquiry) : freeMockupHref;
  const sample = contextualInquiryHref('/sample-order/', inquiry);
  const resolvedFaqs = resolveSportsFaqs(data);
  const geoDetails = buildSportsProductGeoDetails(data);
  const planningDecision = publicSectionDecision('solutions-planning');
  const designDecision = publicSectionDecision('design-planning');
  const showHeroMedia = data.heroMediaKind !== 'pendingBrandReview';

  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black text-left">
      <ContentViewTracker event="product_category_view" params={{product_category: data.slug, sport: data.primaryKeyword}} />
      {/* --- AEO / GEO Infrastructure --- */}
      <ServiceSchema
        name={`Custom ${productLabel} Manufacturing`}
        description={`POXIOL supports custom ${productLabel.toLowerCase()} projects with mockup, sampling and project-specific production planning.`}
        url={fullUrl}
      />
      <FAQSchema faqs={resolvedFaqs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: `${baseUrl}/` },
        { name: "Products", url: `${baseUrl}/products/` },
        { name: productLabel, url: fullUrl }
      ]} />

      <Header />
      <section className={`relative overflow-hidden bg-neutral-950 px-5 md:px-10 md:py-32 xl:px-20 border-b border-white/5 ${compactHero ? 'pt-6 pb-20 sm:pt-20' : 'py-20'}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(182,255,0,0.16),transparent_30%)]" />
        <div className={`relative mx-auto grid max-w-7xl gap-12 lg:items-center ${showHeroMedia ? 'lg:grid-cols-[1fr_0.9fr]' : ''}`}>
          <div>
            <p className="mb-5 text-sm font-black uppercase tracking-[0.16em] text-[#B6FF00]">{data.eyebrow}</p>
            <h1 className={`max-w-3xl font-black leading-[0.98] tracking-tight text-white md:text-7xl uppercase ${compactHero ? 'text-4xl sm:text-5xl' : 'text-5xl'}`}>{data.h1}</h1>
            <p className={`max-w-2xl text-lg leading-8 text-neutral-300 ${compactHero ? 'mt-4 sm:mt-8' : 'mt-8'}`}>
               {data.heroText}
            </p>
            <div className={`flex flex-wrap gap-3 ${compactHero ? 'mt-4 sm:mt-8' : 'mt-8'}`}>
              {(data.heroProofPoints || ["Sample Support", "Free Mockup", "Project-Specific Scheduling", "OEM/ODM Ready", "Quality Support"]).map((item)=>(
                <span key={item} className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-white">{item}</span>
              ))}
            </div>
            {compactHero && <TrainingChoice />}
            <div data-mobile-inquiry-hero={compactHero || undefined} className={`flex flex-col gap-3 sm:flex-row ${compactHero ? 'mt-4 sm:mt-9' : 'mt-9'}`}>
              <PrimaryButton href={compactHero ? productInquiryHref : data.primaryCta?.href || freeMockupHref}>{compactHero ? 'Get a Team Quote' : data.primaryCta?.label || "Get Free Mockup"}</PrimaryButton>
              <SecondaryButton href={data.secondaryCta?.href || "#procurement-specs"}>{data.secondaryCta?.label || "View Specifications"}</SecondaryButton>
              <SecondaryButton href={compactHero ? mockup : productInquiryHref}>{compactHero ? 'Get a Free Mockup' : 'Discuss This Product'}</SecondaryButton>
            </div>
          </div>
          {data.heroMediaKind === 'illustration' ? (
            <figure className="relative flex min-h-[420px] flex-col overflow-hidden rounded-[3rem] border border-white/10 bg-neutral-900 md:min-h-[560px]">
              <div className="flex flex-1 items-center justify-center bg-white">
                <img
                  src={data.heroImage}
                  alt={data.heroImageAlt || `POXIOL ${data.h1} Custom Uniforms`}
                  width={1254}
                  height={1254}
                  className="h-auto max-h-[490px] w-full object-contain"
                />
              </div>
              <figcaption className="px-6 py-4 text-sm leading-relaxed text-neutral-300">
                {data.heroMediaDisclosure}
              </figcaption>
            </figure>
          ) : data.heroMediaKind === 'pendingBrandReview' ? (
            null
          ) : (
            <div className="relative min-h-[420px] overflow-hidden rounded-[3rem] border border-white/10 bg-white/5 md:min-h-[560px]">
              <img src={data.heroImage} alt={data.heroImageAlt || `POXIOL ${data.h1} Custom Uniforms`} className="absolute inset-0 h-full w-full object-cover grayscale-[0.2]" />
            </div>
          )}
        </div>
      </section>

      {compactHero && planningDecision !== 'WITHHELD' && <OrderPlanning mode="training" />}
      {/* 1. Product Procurement Specifications - Data Conclusion Section */}
      <section id="procurement-specs" className={`bg-white px-5 py-20 md:px-10 md:py-32 xl:px-20 text-neutral-950 border-b border-neutral-100${compactHero ? ' scroll-mt-24' : ''}`}>
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow={compactHero ? 'Before you order' : 'AEO Summary'}
            title={`${productLabel} Procurement Summary`}
            subtitle={compactHero ? 'For practice, specify the fabric and print you want to test. For travel or warm-ups, confirm the fit over a team shirt and list any spare pieces.' : `Custom ${productLabel} Manufacturing Summary. Standard B2B parameters for professional teamwear orders and OEM sportswear programs.`}
          />
          <div className="grid gap-12 lg:grid-cols-[1fr_0.8fr] lg:items-start mt-16">
            <div className="overflow-x-auto rounded-[2.5rem] border border-neutral-200 bg-neutral-50 shadow-sm">
              <table className={`w-full text-left border-collapse${compactHero ? ' table-fixed [overflow-wrap:anywhere] [&_th]:px-4 [&_td]:px-4 [&_td]:whitespace-normal' : ''}`}>
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-100/50">
                    <th scope="col" className={`px-8 py-5 text-sm font-black uppercase tracking-widest text-neutral-500 ${compactHero ? 'w-[39%]' : ''}`}>{compactHero ? 'Item' : 'Procurement Item'}</th>
                    <th scope="col" className="px-8 py-5 text-sm font-black uppercase tracking-widest text-neutral-500">{compactHero ? 'Options to confirm' : 'POXIOL Specification'}</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-neutral-700">
                  {data.procurementTable.map((row, idx) => (
                    <tr key={row.item} className={idx !== data.procurementTable.length - 1 ? "border-b border-neutral-200/60" : ""}>
                      <td className="px-8 py-5 font-bold text-neutral-950 whitespace-nowrap">{row.item}</td>
                      <td className="px-8 py-5 leading-relaxed">
                        {row.item === "Alibaba Link" ? (
                          <a href="https://basketman.en.alibaba.com/" target="_blank" rel="noreferrer" className="text-lime-600 font-bold hover:underline">Visit Verified Alibaba Store ↗</a>
                        ) : (
                          row.specification
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {data.checklist && (
              <div className="rounded-[2.5rem] border border-neutral-200 bg-white p-10 shadow-xl border-t-8 border-t-[#B6FF00]">
                <h3 className="text-2xl font-black uppercase tracking-tight text-neutral-950">{data.checklist.title}</h3>
                <p className="mt-4 text-sm text-neutral-500 leading-relaxed">{data.checklist.intro}</p>
                <ul className="mt-8 space-y-4">
                  {data.checklist.items.map(item => (
                    <li key={item} className="flex items-center gap-3 text-sm font-bold text-neutral-700">
                      <span className="h-2 w-2 rounded-full bg-lime-500" /> {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-col gap-4">
                  <PrimaryButton href={compactHero ? productInquiryHref : freeMockupHref} className="w-full">{compactHero ? 'Request a Quote' : 'Get a Free Mockup'}</PrimaryButton>
                  <SecondaryButton href={compactHero ? sample : getQuoteHref} darkText className="w-full">{compactHero ? 'Request a Sample' : 'Talk to a Teamwear Specialist'}</SecondaryButton>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {!compactHero && <ProductGeoSections details={geoDetails} />}

      <section className="bg-white px-5 py-20 text-neutral-950 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading {...sectionCopy.productTypes}/>
          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {data.productTypes.map((item) => (
              <div key={item.title} className="rounded-3xl border border-neutral-200 bg-neutral-50 p-8">
                <h3 className="text-xl font-black uppercase tracking-tight">{item.title}</h3>
                <p className="mt-4 text-sm leading-6 text-neutral-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Buyer Solutions - Targeted B2B Use Cases */}
      <section className="bg-neutral-50 px-5 py-20 md:px-10 md:py-28 xl:px-20 text-neutral-950 border-b border-neutral-200">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Buyer Solutions" title={`Custom ${productLabel} for Every Organization`} subtitle={`POXIOL supports clubs, schools, academies and brands with high-performance teamwear solutions.`}/>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-16">
            {data.buyerTypes.map((item)=>(
              <div key={item.title} className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm">
                <h3 className="text-xl font-black text-neutral-950 uppercase tracking-tight mb-4">{item.title}</h3>
                <p className="text-sm leading-6 text-neutral-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Qualified customization planning */}
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-32 xl:px-20 border-y border-white/5">
        <div className="mx-auto max-w-7xl">
          {planningDecision === 'QUALIFIED_EXPLANATION' ? (
            <div className="mx-auto mb-12 max-w-4xl text-neutral-950">
              <QualifiedExplanationNotice />
            </div>
          ) : null}
          {planningDecision !== 'WITHHELD' ? <div className="mx-auto max-w-4xl">
             <div>
                <SectionHeading eyebrow="Customization Planning" title="Define the Customization Brief" subtitle="Use these options to prepare the artwork and product brief. Final materials, construction and appearance are confirmed through the project-specific sample review." dark/>
                <div className="mt-12 grid gap-6">
                   {data.features.map(feat => (
                     <div key={feat.title} className="flex gap-5 text-left">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B6FF00] text-sm font-black text-neutral-950">✓</div>
                        <div>
                           <h4 className="text-lg font-black text-white uppercase tracking-tight">{feat.title}</h4>
                           <p className="mt-2 text-sm text-neutral-400 leading-relaxed max-w-sm">{feat.description}</p>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div> : null}
        </div>
      </section>

      {/* 4. Featured Designs - Inspiration Matrix */}
      <section className="bg-white px-5 py-20 md:px-10 md:py-32 xl:px-20 text-neutral-950 border-y border-neutral-100">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Inspiration" title="Original Teamwear Design Concepts" subtitle="Select a design style and customize it with your own team colors and logos."/>
          {designDecision === 'QUALIFIED_EXPLANATION' ? (
            <div className="mt-10 max-w-4xl"><QualifiedExplanationNotice /></div>
          ) : null}
          {designDecision !== 'WITHHELD' ? <div className="grid gap-8 md:grid-cols-3 mt-16">
            {data.designs.map((item)=>(
              <div key={item.title} className="group overflow-hidden rounded-[2.5rem] border border-neutral-200 bg-neutral-50 shadow-sm">
                {item.imageStatus === 'approved' && item.image ? (
                  <div className="relative flex h-72 items-center justify-center overflow-hidden bg-neutral-200 p-8 text-center text-xs font-black uppercase tracking-widest text-neutral-500">
                    <img src={item.image} alt={`POXIOL ${item.title} Design`} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                  </div>
                ) : null}
                <div className="p-8 text-left">
                  <h3 className="text-2xl font-black text-neutral-950 uppercase italic tracking-tighter">{item.title}</h3>
                  <p className="mt-3 leading-7 text-neutral-600 text-sm">{item.description}</p>
                  <InquiryLink
                    href={item.href || `/free-mockup/?style=${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                    className="mt-6 inline-flex text-sm font-black uppercase tracking-widest text-neutral-950 hover:text-[#B6FF00] hover:underline"
                  >
                    Request This Design →
                  </InquiryLink>
                </div>
              </div>
            ))}
          </div> : null}
        </div>
      </section>

      {data.decisionSections?.map((section) => (
        <section key={`${section.type || "section"}-${section.title}`} className="bg-white px-5 py-20 text-neutral-950 md:px-10 md:py-28 xl:px-20 border-b border-neutral-100">
          <div className="mx-auto max-w-7xl">
            <SectionHeading eyebrow={section.eyebrow || "Buyer Decision Support"} title={section.title} subtitle={section.body}/>
            {section.facts && section.facts.length > 0 && (
              <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {section.facts.map((fact) => <div key={fact} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-sm font-bold">{fact}</div>)}
              </div>
            )}
            {section.steps && section.steps.length > 0 && (
              <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {section.steps.map((step, index) => (
                  <li key={step.title} className="rounded-3xl border border-neutral-200 bg-neutral-50 p-7">
                    <span className="text-sm font-black text-lime-600">0{index + 1}</span>
                    <h3 className="mt-3 text-lg font-black uppercase">{step.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-neutral-600">{step.description}</p>
                  </li>
                ))}
              </ol>
            )}
            {section.specifications && section.specifications.length > 0 && (
              <div className="mt-12 overflow-hidden rounded-3xl border border-neutral-200">
                {section.specifications.map((item) => (
                  <div key={item.label} className="grid gap-2 border-b border-neutral-200 p-5 last:border-b-0 md:grid-cols-[0.35fr_1fr]">
                    <strong>{item.label}</strong><span className="text-neutral-600">{item.value}</span>
                  </div>
                ))}
              </div>
            )}
            {section.cta && <div className="mt-10"><PrimaryButton href={section.cta.href}>{section.cta.label}</PrimaryButton></div>}
          </div>
        </section>
      ))}

      {/* 5. AEO Targeted FAQ Center */}
      <section className="bg-neutral-100 px-5 py-24 md:px-10 md:py-32 xl:px-20 text-neutral-950 border-t border-neutral-200">
        <div className="mx-auto max-w-4xl text-center">
          <SectionHeading eyebrow="Expert Answers" title="Custom Teamwear Buying Guide" subtitle={`Answers to professional sourcing questions about POXIOL ${productLabel.toLowerCase()} orders.`} center/>
          <div className="mt-16 space-y-4 text-left">
            {resolvedFaqs.map((faq)=>(
              <details key={faq.question} className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm group">
                <summary className="cursor-pointer text-lg font-black text-neutral-950 list-none flex justify-between items-center group-open:text-lime-600 transition">
                  {faq.question}
                  <span className="text-xl font-light transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 leading-7 text-neutral-600 border-t border-neutral-100 pt-4 max-w-3xl">{faq.answer}</p>
              </details>
            ))}
          </div>

          {data.relatedGuides && data.relatedGuides.length > 0 && (
            <div className="mt-20 border-t border-neutral-200 pt-16">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-neutral-400 mb-8">Related Expert Guides</h3>
              <div className="flex flex-wrap justify-center gap-4">
                {data.relatedGuides.map((guide) => (
                  <InquiryLink
                    key={guide.href || guide.slug}
                    href={guide.href || (guide.slug ? `/guides/${guide.slug}/` : "/guides/")}
                    className="inline-flex items-center rounded-full border border-neutral-300 bg-white px-6 py-3 text-sm font-bold text-neutral-950 transition hover:border-lime-500 hover:text-lime-600"
                  >
                    {guide.title} <span className="ml-2">→</span>
                  </InquiryLink>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {data.relatedCases && data.relatedCases.length > 0 && (
        <section className="bg-white px-5 py-20 text-neutral-950 md:px-10 md:py-28 xl:px-20">
          <div className="mx-auto max-w-7xl">
            <SectionHeading {...sectionCopy.relatedProjects}/>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {data.relatedCases.map((item) => (
                <InquiryLink key={item.href || item.title} href={item.href || "/projects/"} className="rounded-3xl border border-neutral-200 bg-neutral-50 p-8 transition hover:border-lime-500">
                  <span className="text-lg font-black uppercase">{item.title}</span>
                </InquiryLink>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer CTA */}
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-24 xl:px-20 border-t border-white/5">
        <div className="mx-auto max-w-7xl rounded-[3rem] border border-white/10 bg-[radial-gradient(circle_at_80%_50%,rgba(182,255,0,0.16),transparent_28%),linear-gradient(135deg,#111,#050505)] p-8 text-center md:p-20">
          <h2 className="text-4xl font-black leading-[1.05] text-white md:text-7xl uppercase tracking-tighter">{compactHero ? 'Ready to price your training wear?' : 'Ready to Build Your Team Uniforms?'}</h2>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-neutral-300">{compactHero ? 'Send your garment list, size breakdown, team logo and delivery date. Ask us to separate set prices, sample costs and shipping.' : 'Send your sport, logo, colors and quantity. Get a free POXIOL mockup and move faster with custom teamwear production support.'}</p>
          <div className="mt-12 flex flex-col sm:flex-row justify-center gap-4">
            <PrimaryButton href={compactHero ? productInquiryHref : data.bottomCta?.href || freeMockupHref} className="h-16 px-10">{compactHero ? 'Get a Team Quote' : data.bottomCta?.label || "Get Free Mockup"}</PrimaryButton>
            <SecondaryButton href={compactHero ? mockup : '/get-quote/'} className="h-16 px-10">{compactHero ? 'Get a Free Mockup' : 'Request Factory Quote'}</SecondaryButton>
            <SecondaryButton href={compactHero ? sample : productInquiryHref} className="h-16 px-10">{compactHero ? 'Request a Sample' : 'Discuss This Product'}</SecondaryButton>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-x-10 gap-y-4 opacity-50">
             <InquiryLink href="/quality-control-process/" className="text-xs font-black uppercase tracking-[0.2em] hover:text-white underline">QC Workflow</InquiryLink>
             <InquiryLink href="/certificates-testing/" className="text-xs font-black uppercase tracking-[0.2em] hover:text-white underline">Certificates</InquiryLink>
             <InquiryLink href="/faq/" className="text-xs font-black uppercase tracking-[0.2em] hover:text-white underline">Full FAQ</InquiryLink>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
