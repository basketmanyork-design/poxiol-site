import type { Metadata } from "next";
import Link from "next/link";
import {getSitePage} from "@/lib/sanity/content";
import {metadataFromCmsPage} from "@/components/cms/PageTemplate";
import { Header, Footer, PrimaryButton, SecondaryButton, SectionHeading } from "@/components/ui";
import { Layers, Rocket, Users, ShieldCheck, CheckCircle2, Package, Layout, Palette, PenTool, ClipboardCheck, Globe, Trophy, Store, ClipboardList, Ruler, Zap } from "lucide-react";
import {BuyerDecisionPanel} from '@/components/seo-growth/BuyerDecisionPanel'
import {SEO033_OEM_ODM_CONTENT} from '@/lib/seo-growth/seo-033-content'

const userGroups = [
  {
    icon: <Rocket className="h-6 w-6 text-lime-400" />,
    title: "Teamwear Distributors",
    desc: "Plan product ranges for downstream team clients, with separate specifications, sample approvals and reorder requirements."
  },
  {
    icon: <Globe className="h-6 w-6 text-lime-400" />,
    title: "Dealers",
    desc: "Translate club and school briefs into clear products, artwork, quantities, sizes and target dates for review."
  },
  {
    icon: <Store className="h-6 w-6 text-lime-400" />,
    title: "Sportswear Brands",
    desc: "Plan brand-owned collections with confirmed product specifications, authorized artwork, labels, packaging and sample requirements."
  },
  {
    icon: <Trophy className="h-6 w-6 text-lime-400" />,
    title: "Custom Resellers",
    desc: "Coordinate client approvals, personalized team rosters and repeat requests through a clear project brief."
  }
];

const workflow = [
  { step: "01", title: "Brand & Product Brief", desc: "Understanding your target market, sport category, design style, and order plan." },
  { step: "02", title: "Collection Planning", desc: "Organizing your product plan into a clear collection structure (e.g., jersey + shorts + accessories)." },
  { step: "03", title: "Mockup & Design", desc: "Creating a visual mockup based on your logo, colors, and sport category for confirmation." },
  { step: "04", title: "Sample Development", desc: "Verifying fabric, fit, construction, printing effect, and product details with a physical sample." },
  { step: "05", title: "Production & QC", desc: "Scaling to bulk production with rigorous quality control, size verification, and alignment checks." },
  { step: "06", title: "Packing & Delivery", desc: "Customized packing requirements (size grouping, labeling) and shipment preparation for global delivery." }
];

const categories = [
  "Basketball Uniforms", "Soccer Kits", "Baseball & Softball", "Running & Marathon", "Training & Tracksuits",
  "American Football", "Volleyball Sets", "Ice Hockey Jerseys", "Tennis & Golf Wear", "Corporate Sportswear"
];

const customizationOptions = [
  { group: "Visual", items: ["Team/Brand Logo", "Player Name & Number", "Original Patterns", "Custom Colors", "Collection Series"] },
  { group: "Product", items: ["Fabric Weight & Type", "Fit & Sizing", "Jersey & Shorts Sets", "Tracksuit Combination", "Event Apparel"] },
  { group: "Brand", items: ["Private Label Planning", "Label Placement", "Custom Packaging", "Catalog Support", "Repeat Order Plan"] }
];

const advantages = [
  { title: "Multi-Sport Range", desc: "Support across many teamwear categories to help you expand beyond a single sport." },
  { title: "Project-Based Quantity", desc: "Order quantity is confirmed according to the product format and project requirements so brands can plan testing before larger commitments." },
  { title: "Mockup Review", desc: "Confirm artwork, placement and product requirements before the sample plan is agreed." },
  { title: "Sampling Support", desc: "Verifying product quality, fit, and print effect before scaling to bulk orders." },
  { title: "Teamwear Specialization", desc: "Built around the specific use cases of clubs, schools, teams, and sports events." }
];

const pageKey = "oem-odm";
// Local editorial override; preserve CMS canonical, robots and media data.
const oemPositioning = {
  title: "OEM/ODM Teamwear for Distributors and Brands | POXIOL",
  heading: "OEM/ODM Teamwear for Channel Partners",
  description: "OEM/ODM teamwear for teamwear distributors, dealers, sportswear brands and custom resellers worldwide. Plan client collections, samples and repeat orders.",
};

const oemFaqs = [
  { question: 'What is the difference between OEM and ODM here?', answer: 'OEM means the buyer brings the design and the garment is built to that specification. ODM means an existing POXIOL-developed style is adapted with the buyer branding. Which route applies is confirmed from the brief rather than assumed from the product type.' },
  { question: 'What should a buyer send before a quotation?', answer: 'The intended use, the item list, the size range, the quantity basis, the decoration method, the label and packaging requirements, and the delivery destination. A finished tech pack is not required for a first review.' },
  { question: 'Can a brand start with one style instead of a full collection?', answer: 'Yes. The starting scope is agreed per project. A single style is reviewed the same way a collection is: specification, mockup, and whether a physical sample is required before production is scheduled.' },
  { question: 'Who owns the artwork and the marks on a garment?', answer: 'The buyer supplies artwork it owns or is authorised to use. League marks, club crests and third-party brand marks have to be authorised by the buyer, and POXIOL does not produce protected marks without that authorisation.' },
  { question: 'How are repeat orders handled?', answer: 'Approved specifications, size breakdowns and production records are kept for the account. What is reused as-is and what has to be re-approved is stated for each batch rather than assumed.' },
  { question: 'Who owns the design in an ODM project?', answer: 'The buyer owns the branding it supplies: names, marks, colours and the identity applied to the garment. The style, pattern and construction developed by POXIOL on the basis of an existing range remain part of that range. What a buyer may take to another supplier, and what stays with the range it came from, is written into the agreement before development starts rather than settled afterwards.' },
  { question: 'Can a pattern be moved to another factory?', answer: 'That depends on where the pattern came from, and it is decided at the start of the project rather than at the end. A pattern the buyer supplied, or one developed from the buyer\'s own measurements and paid for as development, is the buyer\'s to reuse. A pattern adapted from a POXIOL range is not transferred as a standalone asset. Putting this in writing before development begins is what prevents the argument later.' },
  { question: 'Does a small ODM change make the project OEM?', answer: 'No. Changing a colour, a collar or one panel on an existing style is still ODM, because the specification is being developed from a reference rather than supplied by the buyer. It becomes OEM when the buyer supplies the specification itself: the cut, the construction, the materials and the measurements, complete enough that the factory is building to an instruction instead of interpreting one.' },
]

const oemServiceSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      '@id': 'https://www.poxiol.com/oem-odm/#breadcrumb',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.poxiol.com/' },
        { '@type': 'ListItem', position: 2, name: 'Solutions', item: 'https://www.poxiol.com/solutions/' },
        { '@type': 'ListItem', position: 3, name: 'OEM/ODM Teamwear for Channel Partners', item: 'https://www.poxiol.com/oem-odm/' },
      ],
    },
    {
      '@type': 'Service',
      '@id': 'https://www.poxiol.com/oem-odm/#service',
      name: 'OEM/ODM Teamwear for Channel Partners',
      description: 'OEM/ODM teamwear for teamwear distributors, dealers, sportswear brands and custom resellers worldwide. Plan client collections, samples and repeat orders.',
      url: 'https://www.poxiol.com/oem-odm/',
      provider: { '@type': 'Organization', name: 'POXIOL', url: 'https://www.poxiol.com/' },
    },
    {
      '@type': 'FAQPage',
      '@id': 'https://www.poxiol.com/oem-odm/#faq',
      mainEntity: oemFaqs.map(({question, answer}) => ({'@type': 'Question', name: question, acceptedAnswer: {'@type': 'Answer', text: answer}})),
    },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const page = await getSitePage(pageKey);
  return metadataFromCmsPage(page, oemPositioning);
}

export default async function OEMPage() {
  const page = await getSitePage(pageKey);
  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(oemServiceSchema) }}
      />
      <Header />

      {/* Hero Section */}
      <section className="relative px-5 pt-3 pb-16 md:pt-10 md:px-10 md:pb-24 xl:px-20 overflow-hidden border-b border-white/5">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[800px] h-[800px] bg-lime-500/10 blur-[160px] rounded-full"></div>
        <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-2 lg:items-center relative z-10">
          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-[0.14em] text-lime-400 sm:mb-5 sm:text-sm">{page.eyebrow || "Strategic Manufacturing"}</p>
            <h1 className="text-[1.625rem] font-black leading-[1.05] tracking-tight min-[360px]:text-[2rem] sm:text-5xl lg:text-6xl uppercase">
              {oemPositioning.heading}
            </h1>
            <p className="mt-3 max-w-xl text-base leading-6 text-neutral-400 sm:mt-6 sm:text-xl sm:leading-relaxed">
              OEM follows your specifications. ODM adapts a reference style. For teamwear distributors, dealers, sportswear brands and custom resellers worldwide.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:mt-8 sm:gap-4">
              <PrimaryButton href="/get-quote/" className="min-h-14 max-[360px]:px-3 max-[360px]:text-sm sm:flex-1 sm:px-3">Discuss Your OEM Project</PrimaryButton>
              <SecondaryButton href="/contact/" className="min-h-14 sm:flex-1 sm:px-3">Ask a Project Question</SecondaryButton>
            </div>
          </div>
          <div className="relative group">
            <div className="absolute -inset-4 rounded-[3rem] bg-lime-400/10 blur-2xl group-hover:bg-lime-400/20 transition"></div>
            <figure className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-neutral-900 shadow-2xl">
              <img
                src="/images/poxiol-teamwear-hero-poxiol-only-v2.webp"
                alt="Illustrative basketball, soccer and training range with POXIOL wordmarks"
                width={1254}
                height={1254}
                className="h-auto w-full object-contain"
              />
              <figcaption className="px-6 py-4 text-sm leading-relaxed text-neutral-300">
                Illustrative teamwear configuration — not a factory or completed-order photograph.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Overview */}
      <section className="bg-white text-neutral-950 px-5 py-24 md:px-10 md:py-32 xl:px-20">
        <div className="mx-auto max-w-4xl text-center">
          <SectionHeading eyebrow="Service Overview" title="When should I choose OEM or ODM for teamwear?" center />
          <p className="mt-8 text-xl text-neutral-600 leading-relaxed">
            Choose OEM when your tech pack defines the cut, fabric and measurements. Send your size chart and authorized artwork. Choose ODM when you need to adapt a reference style to your market and still have decisions to make about fit or fabric.
          </p>
          <p className="mt-5 text-lg leading-8 text-neutral-700">
            Compare <Link className="font-bold underline decoration-lime-600 underline-offset-4" href="/products/basketball-uniforms/">basketball uniform options</Link> and <Link className="font-bold underline decoration-lime-600 underline-offset-4" href="/products/soccer-jerseys/">soccer kit configurations</Link> before listing the items in each set.
          </p>
          <h3 id="supplier-review" className="scroll-mt-32 mt-8 text-2xl font-black">What needs a new sample on a repeat order?</h3>
          <p className="mt-3 text-base leading-7 text-neutral-700">
            Send the approved style revision and a list of changes. For a sponsor update, ask for a placement proof on the smallest size. For a new fabric or pattern, request a fit review and confirm whether a replacement sample is needed. Ask the factory to separate one-time development fees from repeat unit costs.
          </p>
          <p className="mt-4 font-bold underline underline-offset-4">
            <Link href="/private-label-teamwear/#pack-check">Check a packed sample</Link> · <Link href="/get-quote/?planner=reorder&amp;source=%2Foem-odm%2F&amp;product=OEM+%2F+ODM+Teamwear#kit-planner">Compare a repeat order</Link>
          </p>
        </div>
      </section>

      {/* Search intent pilot */}
      <section className="bg-neutral-100 px-5 py-20 text-neutral-950 md:px-10 md:py-24 xl:px-20">
        <div className="mx-auto max-w-4xl text-center">
          <SectionHeading eyebrow="Buyer Comparison" title="Compare OEM/ODM Sportswear Development Paths" center />
          <p className="mt-8 text-lg leading-relaxed text-neutral-600">
            If you are comparing an ODM sportswear manufacturer, a uniform OEM supplier or another OEM/ODM sportswear development path, begin with the same project inputs: product category, reference styles, authorized artwork, fabric and construction requirements, size range, quantities, sample objectives, packaging needs, target date and destination.
          </p>
          <p className="mt-5 text-lg leading-relaxed text-neutral-600">
            POXIOL reviews those inputs before confirming the suitable OEM or ODM path, quotation scope, sample plan or timing. For production-stage questions, use the manufacturing workflow to review the steps that follow an approved brief.
          </p>
          <Link
            href="/manufacturing/"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full border border-neutral-950 px-7 py-3 text-center text-sm font-black uppercase tracking-wide text-neutral-950 transition hover:bg-neutral-950 hover:text-white"
          >
            Review the manufacturing workflow →
          </Link>
        </div>
      </section>

      {/* Partner Groups */}
      <section className="px-5 py-24 md:px-10 md:py-32 xl:px-20 bg-white text-black">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="B2B Solutions" title="Who Our OEM/ODM Service Is For" center />
          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {userGroups.map((group, idx) => (
              <div key={idx} className="group rounded-3xl border border-neutral-100 bg-neutral-50 p-8 transition hover:bg-neutral-900 hover:text-white">
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-200 text-neutral-900 group-hover:bg-white/10 group-hover:text-lime-400">
                  {group.icon}
                </div>
                <h3 className="mb-4 text-2xl font-black uppercase tracking-tight leading-none">{group.title}</h3>
                <p className="text-neutral-600 group-hover:text-neutral-400 text-sm leading-relaxed">{group.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OEM vs ODM */}
      <section className="px-5 py-24 md:px-10 md:py-32 xl:px-20 border-b border-white/5">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Service Models" title="OEM vs ODM Support" dark center />
          <div className="mt-16 grid gap-16 lg:grid-cols-2">
            <div className="rounded-[3rem] bg-neutral-900 p-12 border border-white/5">
              <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-lime-400 text-black">
                <Layout className="h-7 w-7" />
              </div>
              <h2 className="text-4xl font-black mb-6 uppercase tracking-tight">OEM Support</h2>
              <p className="text-xl text-neutral-400 leading-relaxed mb-8">
                Mark the details that must match your specification and any changes you can accept. Share your <Link className="text-lime-400 underline underline-offset-4" href="/private-label-teamwear/#label-options">label and packaging requirements</Link> with the artwork.
              </p>
              <ul className="grid gap-4 sm:grid-cols-2">
                {["Private Label Uniforms", "Design Adaptation", "Logo/Label Placement", "Color Direction", "Bulk Production", "Product Sets"].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 font-bold text-neutral-200 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-lime-400" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[3rem] bg-lime-400 p-12 text-black">
              <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-black text-lime-400">
                <PenTool className="h-7 w-7" />
              </div>
              <h2 className="text-4xl font-black mb-6 uppercase tracking-tight">ODM Support</h2>
              <p className="text-xl text-black/80 leading-relaxed mb-8">
                Identify which garments, fabrics and fits are still open. Agree on a reference style and a mockup, then decide which details to test on a physical sample.
              </p>
              <ul className="grid gap-4 sm:grid-cols-2">
                {["Original Concepts", "Range Planning", "Category Expansion", "Fabric Suggestions", "Collection Mockups", "Sample Development"].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 font-bold text-black text-sm">
                    <CheckCircle2 className="h-4 w-4 text-black" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Ownership matrix */}
      <section className="border-b border-white/5 bg-neutral-950 px-5 py-24 md:px-10 md:py-32 xl:px-20">
        <div className="mx-auto max-w-5xl">
          <SectionHeading eyebrow="Ownership and Responsibility" title="OEM vs ODM: who owns what" dark center />
          <p className="mx-auto mt-6 max-w-3xl text-center text-lg leading-8 text-neutral-400">
            The starting point decides who does the work. This table covers the part buyers usually discover late: who owns the outcome when something has to change.
          </p>
          <div className="mt-14 overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Question</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">OEM</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">ODM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-400">
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white">Who supplies the design</td>
                  <td className="px-6 py-5">The buyer. Artwork, tech pack and colour direction arrive as a specification the factory works to.</td>
                  <td className="px-6 py-5">POXIOL develops the design direction from a reference style and the buyer&rsquo;s market, then applies buyer branding.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white">Who owns the pattern</td>
                  <td className="px-6 py-5">The buyer&rsquo;s pattern if one is supplied; otherwise it is developed to the buyer&rsquo;s measurements and stays tied to that buyer&rsquo;s specification.</td>
                  <td className="px-6 py-5">The pattern is developed by POXIOL on the basis of an existing style. What the buyer may take elsewhere is stated in writing before development starts.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white">Who decides whether a sample is needed</td>
                  <td className="px-6 py-5">Both sides. A buyer-supplied specification usually needs a sample to confirm interpretation, not to invent the garment.</td>
                  <td className="px-6 py-5">The sample is the normal next step, because the design is being created and there is nothing to interpret yet.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white">Who carries revision rounds</td>
                  <td className="px-6 py-5">Revisions follow the buyer&rsquo;s change requests. A change to the supplied specification is a new instruction, and its effect on cost and schedule is quoted rather than absorbed silently.</td>
                  <td className="px-6 py-5">Development revisions belong to the development stage. How many rounds are included is agreed before the first sample, not negotiated after it.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white">Who decides the fit</td>
                  <td className="px-6 py-5">The buyer, through the size chart and the fit notes it supplies. The factory&rsquo;s job is to hit them.</td>
                  <td className="px-6 py-5">POXIOL proposes a fit block; the buyer approves it. Approval is what converts a proposal into a specification.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white">How brand presentation is handled</td>
                  <td className="px-6 py-5">Labels, hangtags, packaging and mark placement are applied to the buyer&rsquo;s instruction, using artwork the buyer is authorised to use.</td>
                  <td className="px-6 py-5">The same, with one addition: the range itself carries the buyer&rsquo;s identity, so naming and collection structure are agreed during development.</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white">What a reorder reuses</td>
                  <td className="px-6 py-5">The approved specification and the pattern built from it, provided the buyer resupplies the same artwork and materials.</td>
                  <td className="px-6 py-5">The approved style revision, which is why the revision has to be recorded rather than remembered.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Failure modes */}
      <section className="border-b border-white/5 px-5 py-24 md:px-10 md:py-32 xl:px-20">
        <div className="mx-auto max-w-6xl">
          <SectionHeading eyebrow="Risk Review" title="What goes wrong in OEM and ODM projects" dark center />
          <p className="mx-auto mt-6 max-w-3xl text-center text-lg leading-8 text-neutral-400">
            These are not supplier failures in most cases. They are points where the two sides assumed different things and nobody wrote the difference down.
          </p>
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "The tech pack is treated as complete when it is not", body: "A pack that names a fabric without a construction, or a colour without a reference, is a direction rather than a specification. The factory fills the gaps with its own defaults, and the gaps are exactly where the approval later breaks." },
              { title: "ODM scope is agreed verbally", body: "Development work has no unit price to anchor it. If the number of concepts, the number of revision rounds and the point at which development ends are not written down, both sides end up measuring progress against a different finish line." },
              { title: "Sample approval does not cover colour", body: "A sample approved for fit and construction is often shipped before the print colour is signed off. Approve both, on the same piece, before bulk is cut." },
              { title: "Change requests arrive without a date", body: "A change is cheap before material is cut and expensive after. Once a change request has no date against it, the question of who pays for the rework becomes a conversation instead of a record." },
              { title: "The reorder is placed against a description", body: "Repeat orders go wrong when the reference is a written description and the original garment is gone. A sealed reference piece from the approved batch prevents most of these." },
              { title: "Marks are used without authorisation", body: "League logos, club crests and third-party brand marks need the buyer's authorisation. Producing them without it transfers a legal exposure to the buyer that no quality check will catch." },
            ].map((item) => (
              <li key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-7">
                <h3 className="text-lg font-black text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-neutral-400">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Commercial structure */}
      <section className="border-b border-white/5 bg-neutral-900 px-5 py-24 md:px-10 md:py-32 xl:px-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow="Commercial Structure" title="How the cost of an OEM/ODM project splits" dark center />
          <p className="mx-auto mt-6 max-w-3xl text-center text-lg leading-8 text-neutral-400">
            Two different things are being bought, and mixing them in one number is what makes quotations hard to compare. The split below is the structure; the figures belong in your own quotation.
          </p>
          <div className="mt-14 grid gap-6 md:grid-cols-2">
            {[
              { label: "One-time development", items: ["Pattern development and grading", "Mockup and artwork preparation", "Sample construction and shipping", "Development revision rounds"] },
              { label: "Volume production", items: ["Material and trim consumption", "Cutting, sewing and finishing", "Printing and embellishment", "Labels, packaging and outbound handling"] },
            ].map((group) => (
              <div key={group.label} className="rounded-2xl border border-white/10 bg-white/5 p-8">
                <h3 className="text-xl font-black uppercase tracking-tight text-lime-400">{group.label}</h3>
                <ul className="mt-6 space-y-3">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-6 text-neutral-300">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-400"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-10 text-sm leading-7 text-neutral-500">
            Ask for the two parts separately. A quotation that folds development into a unit price cannot be compared with one that does not, and it hides what a reorder should actually cost. Quantity structure, included revision rounds and production scheduling are confirmed against the project brief rather than published here as fixed figures.
          </p>
        </div>
      </section>

      <BuyerDecisionPanel content={SEO033_OEM_ODM_CONTENT} />

      <section className="border-b border-white/5 px-5 pb-24 md:px-10 md:pb-32 xl:px-20">
        <div className="mx-auto max-w-4xl rounded-[2.5rem] border border-white/10 bg-white/5 p-8 text-center md:p-12">
          <h2 className="text-3xl font-black tracking-tight md:text-4xl">Need help choosing between OEM and ODM?</h2>
          <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-neutral-400">
            Use the decision guide to compare the two paths, identify which project inputs are already fixed, and prepare the open questions before requesting a quote.
          </p>
          <Link
            href="/guides/oem-odm-sportswear-manufacturing-guide-for-brands/"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-lime-400 px-7 py-3 text-center text-sm font-black uppercase tracking-wide text-neutral-950 transition hover:bg-white"
          >
            Compare OEM and ODM paths
          </Link>
        </div>
      </section>

      {/* Workflow */}
      <section className="px-5 py-24 md:px-10 md:py-32 xl:px-20 bg-neutral-100 text-black overflow-hidden relative">
        <div className="mx-auto max-w-7xl relative z-10">
          <SectionHeading eyebrow="The Development Journey" title="OEM/ODM Workflow" center />
          <p className="mx-auto mt-6 max-w-3xl text-center text-lg leading-8 text-neutral-700">
            Agree on <Link href="/quality-control-process/" className="font-bold underline decoration-lime-600 underline-offset-4">quality checks</Link> before production. Keep the approved style, artwork and packing list as a <Link href="/private-label-teamwear/#reorders" className="font-bold underline decoration-lime-600 underline-offset-4">reference for repeat orders</Link>.
          </p>
          <div className="mt-20 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {workflow.map((step, idx) => (
              <div key={idx} className="relative group p-10 rounded-[2.5rem] bg-white transition hover:bg-neutral-900 hover:text-white">
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-5xl font-black text-neutral-200 group-hover:text-white/10">{step.step}</span>
                  <div className="h-10 w-10 flex items-center justify-center rounded-full bg-lime-400 text-black">
                     <Zap className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tight mb-4">{step.title}</h3>
                <p className="text-neutral-600 group-hover:text-neutral-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="px-5 py-24 md:px-10 md:py-32 xl:px-20 border-b border-white/5">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-16 lg:grid-cols-2 lg:items-end mb-16">
            <SectionHeading eyebrow="Product Scope" title="OEM/ODM Product Categories" dark />
            <p className="text-xl text-neutral-400">
              List the garments in each set and the sizes you need. Separate match kits, training layers and staff apparel so each item can be quoted clearly.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((cat, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-white/5 border border-white/5 text-center font-bold uppercase tracking-tight text-neutral-300 transition hover:bg-lime-400 hover:text-black">
                {cat}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customization Options */}
      <section className="px-5 py-24 md:px-10 md:py-32 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Capabilities" title="Deep Customization Options" dark center />
          <div className="mt-16 grid gap-8 lg:grid-cols-3">
            {customizationOptions.map((group, idx) => (
              <div key={idx} className="rounded-3xl border border-white/5 bg-white/5 p-10">
                <h3 className="text-2xl font-black mb-8 uppercase text-lime-400 tracking-tight">{group.group}</h3>
                <ul className="space-y-6">
                  {group.items.map((item, subIdx) => (
                    <li key={subIdx} className="flex items-center gap-4">
                      <div className="h-5 w-5 flex items-center justify-center rounded-full bg-white/10">
                         <CheckCircle2 className="h-3 w-3 text-lime-400" />
                      </div>
                      <span className="font-bold text-neutral-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Advantages */}
      <section className="bg-neutral-900 px-5 py-24 md:px-10 md:py-32 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="The Advantage" title="Why Partners Choose POXIOL" dark center />
          <div className="mt-16 grid gap-8 lg:grid-cols-3">
            {advantages.map((adv, idx) => (
              <div key={idx} className="flex flex-col gap-6 p-8 rounded-[2.5rem] bg-white/5 border border-white/5 transition hover:border-lime-400/50">
                <div className="h-12 w-12 rounded-2xl bg-lime-400 text-black flex items-center justify-center">
                   <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tight leading-none">{adv.title}</h3>
                <p className="text-neutral-400 leading-relaxed text-sm">{adv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-neutral-950 border-t border-white/5 px-5 py-20 text-white md:px-10 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-black uppercase tracking-tight md:text-4xl">Sport-specific development paths</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-neutral-400">Use the guide for your sport to check what the sample should show before you approve the specification.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Link key="/oem-basketball-apparel-manufacturer/" href="/oem-basketball-apparel-manufacturer/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">OEM Basketball Apparel</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Specify the artwork on both sides of a reversible jersey and whether shorts are included.</p>
            </Link>
            <Link key="/oem-soccer-apparel-manufacturer/" href="/oem-soccer-apparel-manufacturer/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">OEM Soccer Apparel</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">List outfield and goalkeeper kits separately. Identify the shirts, shorts and socks in each set.</p>
            </Link>
            <Link key="/oem-baseball-apparel-manufacturer/" href="/oem-baseball-apparel-manufacturer/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">OEM Baseball Apparel</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Confirm the jersey opening, sleeve length and number placement for each baseball or softball style.</p>
            </Link>
            <Link key="/oem-volleyball-apparel-manufacturer/" href="/oem-volleyball-apparel-manufacturer/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">OEM Volleyball Apparel</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Specify the libero color and check number visibility on the front and back of each jersey.</p>
            </Link>
            <Link key="/oem-vs-odm-sportswear/" href="/oem-vs-odm-sportswear/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">OEM vs ODM</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">How the two engagement models differ in what the buyer supplies.</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-white/5 px-5 py-20 md:px-10 xl:px-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-black uppercase tracking-tight md:text-4xl">Project questions</h2>
          <div className="mt-10 space-y-8">
          <div id="reference-sample" className="scroll-mt-28"><h3 className="text-lg font-black">What if the sample and drawing disagree?</h3><p className="mt-2 leading-7 text-neutral-300">Mark the revision and date on both references. State which controls fit, artwork position and colour. Ask the factory to flag every conflict on one marked drawing before cutting a sample. Use the physical sample to check fit and material, then approve labels and packing separately.</p><div className="mt-3 flex flex-wrap gap-x-6 text-lime-400 underline underline-offset-4"><Link className="inline-flex min-h-11 items-center" href="/quality-control-process/#factory-check">Verify sample measurements</Link><Link className="inline-flex min-h-11 items-center" href="/private-label-teamwear/#factory-check">Check private label packaging</Link></div></div>
          <div key="What does the buyer need t"><h3 className="text-lg font-black">What does the buyer need to supply to start an OEM project?</h3><p className="mt-2 leading-7 text-neutral-400">A product specification: the garment, the fabric reference, the measurements, the decoration and any label or packaging requirement. OEM starts from a specification you control.</p></div>
          <div key="How is ODM different in pr"><h3 className="text-lg font-black">How is ODM different in practice?</h3><p className="mt-2 leading-7 text-neutral-400">ODM starts before the specification exists. The product direction is defined first, then a development route is chosen, then the specification is written from that route.</p></div>
          <div key="Who owns the tooling and p"><h3 className="text-lg font-black">Who owns the tooling and patterns in an OEM project?</h3><p className="mt-2 leading-7 text-neutral-400">Ownership terms are agreed in the project documents before production. They are not assumed from the engagement model.</p></div>
          <div key="Can a brand start with ODM"><h3 className="text-lg font-black">Can a brand start with ODM and move to OEM later?</h3><p className="mt-2 leading-7 text-neutral-400">Yes, and it is a common path: the first collection establishes the product, then the specification is taken in-house and produced as OEM.</p></div>
          <div key="Where are quality checkpoi"><h3 className="text-lg font-black">Where are quality checkpoints agreed?</h3><p className="mt-2 leading-7 text-neutral-400">They are agreed with the specification, before the first production run, so the inspection criteria match the product rather than a generic list.</p></div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 py-24 md:px-10 md:py-32 xl:px-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-5xl font-black md:text-7xl mb-8 uppercase">Ready to scale?</h2>
          <p className="text-xl text-neutral-400 mb-12">
            The easiest way to begin is by sharing your brand direction, target sport, and reference styles. We will help you understand the next steps for sampling and production.
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <PrimaryButton href="/free-mockup/" className="px-12 py-5 text-xl">Start OEM/ODM Project</PrimaryButton>
            <SecondaryButton href="/contact/" className="px-12 py-5 text-xl">Ask a Project Question</SecondaryButton>
          </div>
        </div>
      </section>

      <section className="bg-neutral-950 px-5 py-20 md:px-10 xl:px-20 border-t border-white/5">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-white md:text-4xl">OEM and ODM Questions</h2>
          <div className="mt-10 space-y-8">{oemFaqs.map(faq => <div key={faq.question}><h3 className="text-lg font-black text-white">{faq.question}</h3><p className="mt-2 leading-7 text-neutral-400">{faq.answer}</p></div>)}</div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
