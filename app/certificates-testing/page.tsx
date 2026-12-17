import {FactoryReview} from '@/components/v8/FactoryReview'
import { Header, Footer, SectionHeading, PrimaryButton, SecondaryButton } from "@/components/ui";
import { ServiceSchema, FAQSchema, BreadcrumbSchema } from "@/components/seo/GEOStructuredData";
import { createPageMetadata, PRESERVED_ROOT_TWITTER_METADATA } from "@/lib/seo/page-metadata";

export const metadata = createPageMetadata({
  title: "Certificates & Testing | Teamwear Quality Documents",
  description: "Review POXIOL custom teamwear quality documents, fabric testing options, inspection records and verified production evidence for B2B sportswear buyers.",
  canonical: "/certificates-testing/",
  metadata: { twitter: PRESERVED_ROOT_TWITTER_METADATA },
});

const documentCategories = [
  {
    title: "Currently verified evidence to review",
    items: [
      { name: "Production inspection workflow", status: "Described and reviewable" },
      { name: "Size measurement and packing checklists", status: "Check your order record" },
      { name: "Artwork and sample approval record", status: "Check the approved revision" },
    ],
  },
  {
    title: "Project or order confirmation",
    items: [
      { name: "Fabric reference and available specification", status: "Confirm for this order" },
      { name: "Color, print and decoration checks", status: "Confirm for this order" },
      { name: "Pre-shipment quality inspection record", status: "Request for this order" },
      { name: "Packaging and labeling checklist", status: "Confirm for this order" },
    ],
  },
  {
    title: "Buyer requirements to share",
    items: [
      { name: "Product and destination market", status: "Include in your brief" },
      { name: "Retailer or club test specifications", status: "Share the method and revision" },
      { name: "Custom packaging and label artwork", status: "Share if applicable" },
    ],
  },
]
const certificatesFaqs = [
  { question: "Can POXIOL provide testing reports?", answer: "Report availability depends on the product, market and test method. Share the fabric, colour, finish and destination. Ask which existing reports cover those details and what may need a new test." },
  { question: "Can I request a QC report before shipment?", answer: "Yes. POXIOL can provide project-based QC records including size measurement, print clarity, stitching inspection and packing quantity review." },
  { question: "Are all documents on this page verified?", answer: "No. A workflow describes the checks. An order record shows what was checked for that order. For a test report, ask for the sample reference, issue date, laboratory and method before relying on it." },
  { question: "Which labeling rules apply to teamwear sold in the United States?", answer: "Ask your importer or compliance team to check the current requirements for the garment and its intended use. Start with the textile and care labeling references in 16 CFR Part 303 and 16 CFR Part 423. Confirm the wording before approving label artwork." },
  { question: "Which test methods should a buyer specify for teamwear fabric?", answer: "For an additional test, share the property to check, the method and revision, and the grade your buyer will accept. For example, a buyer asking about colour transfer during rubbing may specify AATCC TM 8. Ask which sample the laboratory needs." }
];

export default function CertificatesTestingPage() {
  const baseUrl = "https://www.poxiol.com";
  const fullUrl = `${baseUrl}/certificates-testing/`;

  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black">
      <ServiceSchema 
        name="Teamwear Quality Verification & Testing"
        description="Verification of fabric quality, color fastness, and production standards for B2B teamwear."
        url={fullUrl}
      />
      <FAQSchema faqs={certificatesFaqs} />
      <BreadcrumbSchema items={[
        { name: "Home", url: `${baseUrl}/` },
        { name: "Certificates", url: fullUrl }
      ]} />

      <Header />
      <section className="relative overflow-hidden bg-neutral-950 px-5 py-20 md:px-10 md:py-32 xl:px-20 border-b border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(182,255,0,0.12),transparent_30%)]" />
        <div className="relative mx-auto max-w-4xl text-center">
          <SectionHeading level="h1"
            eyebrow="Verification" 
            title="Certificates & Testing for Custom Teamwear Buyers" 
            subtitle="Check which records cover your product, which details need confirming and what to ask before approving production."
            dark
            center
          />
          <p className="mt-10 text-lg leading-relaxed text-neutral-400">
            Have a fabric report or a retailer specification?{' '}
            <a className="inline-flex min-h-11 items-center font-bold text-lime-400 underline underline-offset-4" href="#factory-check">Choose questions about report coverage</a>
          </p>
        </div>
      </section>

      <section className="bg-white px-5 py-20 md:px-10 md:py-28 xl:px-20 text-neutral-950">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-12 md:grid-cols-2">
            {documentCategories.map((cat) => (
              <div key={cat.title} className="rounded-[2.5rem] border border-neutral-200 bg-neutral-50 p-8 md:p-12 shadow-sm">
                <h2 className="text-2xl font-black uppercase tracking-tight text-neutral-950 mb-8">{cat.title}</h2>
                <ul className="space-y-4">
                  {cat.items.map((item) => (
                    <li key={item.name} className="flex flex-col items-start gap-2 border-b border-neutral-200 pb-3 last:border-0 lg:flex-row lg:items-center lg:justify-between">
                      <span className="text-base font-bold text-neutral-800">{item.name}</span>
                      <span className="rounded-xl border border-neutral-300 bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700">
                        {item.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="rounded-[2.5rem] border border-neutral-200 bg-neutral-50 p-8 md:p-12 shadow-sm">
              <h2 className="text-2xl font-black uppercase tracking-tight text-neutral-950 mb-8">Private Label & Packaging Samples</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                 {[
                   "Neck Label Sample",
                   "Hangtag Sample",
                   "Polybag Sample",
                   "Barcode Sticker",
                   "Carton Mark",
                   "Shipping Label"
                 ].map(item => (
                   <div key={item} className="rounded-2xl bg-white border border-neutral-200 p-4 text-sm font-bold text-neutral-600 flex items-center gap-2">
                     <span className="text-lime-600">✓</span> {item}
                   </div>
                 ))}
              </div>
              <p className="mt-8 text-sm text-neutral-600">Ask which packaging photos you can review and when you need to approve them.</p>
            </div>
          </div>

          <section aria-labelledby="market-review" className="mt-10 rounded-[2.5rem] border border-neutral-200 bg-neutral-50 p-6 sm:p-10">
            <h2 id="market-review" className="text-2xl font-black uppercase tracking-tight">Market labeling and additional testing</h2>
            <p className="mt-4 max-w-3xl leading-7 text-neutral-700">Review destination requirements for every order, even if the purchase brief is silent. List any extra tests requested by your customer separately.</p>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="min-w-0 rounded-3xl border border-neutral-200 bg-white p-5 sm:p-7">
                <h3 className="text-xl font-bold">Destination requirements</h3>
                <p className="mt-3 leading-7 text-neutral-700">Ask the importer or compliance team to confirm which current rules apply to the product and intended use before approving labels.</p>
                <dl className="mt-5 space-y-5 text-neutral-700">
                  <div>
                    <dt className="font-bold text-neutral-950">United States</dt>
                    <dd className="mt-1 leading-7">Review 16 CFR Part 303 for textile labeling and 16 CFR Part 423 for care labeling. Check fiber content, origin, company details and care instructions.</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-neutral-950">European Union</dt>
                    <dd className="mt-1 leading-7">Start with Regulation (EU) No 1007/2011. Confirm fibre names, composition and label language for the country of sale.</dd>
                  </div>
                </dl>
              </div>
              <div className="min-w-0 rounded-3xl border border-neutral-200 bg-white p-5 sm:p-7">
                <h3 className="text-xl font-bold">Additional buyer tests</h3>
                <p className="mt-3 leading-7 text-neutral-700">If a retailer, school or club requests a test, send the written specification and identify the sample it covers.</p>
                <dl className="mt-5 space-y-5 text-neutral-700">
                  <div>
                    <dt className="font-bold text-neutral-950">Colour transfer</dt>
                    <dd className="mt-1 leading-7">For a rubbing test, specify the method and revision, such as AATCC TM 8, and the minimum grade your buyer accepts.</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-neutral-950">Restricted substances</dt>
                    <dd className="mt-1 leading-7">For a buyer’s own restricted substances list, share its version, limits and any laboratory or accreditation requirements.</dd>
                  </div>
                </dl>
              </div>
            </div>
            <p className="mt-6 max-w-3xl leading-7 text-neutral-700">These examples are a starting point for review. Naming a requirement does not mean a report is already held. Confirm the scope and availability of documents for your order.</p>
          </section>

          <FactoryReview mode="documents" />
          <div className="mt-10 rounded-3xl border border-neutral-200 bg-neutral-50 p-5 sm:p-10 text-center">
             <h3 className="text-2xl font-black uppercase mb-4">Need Quality Documents?</h3>
             <p className="text-neutral-600 mb-10 leading-relaxed max-w-2xl mx-auto">Send your product type, quantity, target market and testing requirements. POXIOL will confirm which documents can be provided for your specific project.</p>
             <div className="flex flex-col sm:flex-row justify-center gap-4">
                <PrimaryButton href="/contact/?product=Teamwear+testing+documents&source=%2Fcertificates-testing%2F#contact-form">Request Quality Documents</PrimaryButton>
                <SecondaryButton href="/get-quote/?source=%2Fcertificates-testing%2F#quote-form" darkText>Get Factory Quote</SecondaryButton>
             </div>
          </div>
        </div>
      </section>

      {/* AEO FAQ Section */}
      <section className="bg-neutral-900 px-5 py-24 md:px-10 text-neutral-950 border-y border-white/5">
        <div className="mx-auto max-w-4xl text-center">
          <SectionHeading eyebrow="Expert Answers" title="Certificates FAQ" dark center/>
          <div className="mt-16 space-y-4 text-left">
            {certificatesFaqs.map((faq) => (
              <details key={faq.question} className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 group">
                <summary className="cursor-pointer text-lg font-black text-white list-none flex justify-between items-center group-open:text-[#B6FF00] transition">
                  {faq.question}
                  <span className="text-xl font-light transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 leading-7 text-neutral-400 border-t border-white/5 pt-4 max-w-3xl">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
