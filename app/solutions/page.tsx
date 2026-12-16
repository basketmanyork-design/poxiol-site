import type { Metadata } from "next";
import Link from "next/link"
import { Header, Footer, SectionHeading, PrimaryButton, SecondaryButton, freeMockupHref, getQuoteHref } from "@/components/ui";
import {QualifiedExplanationNotice} from '@/components/evidence/QualifiedExplanationNotice';
import {contextualInquiryHref} from '@/lib/inquiry-context';
import {publicSectionDecision} from '@/lib/release/publication-policy';
import RouteBreadcrumbs from "@/components/seo/RouteBreadcrumbs";
import {OrderPlanning} from "@/components/v8/OrderPlanning";

const solutionSeo = {
  title: "B2B Custom Teamwear Solutions | POXIOL",
  description: "Teamwear solutions for teamwear distributors, dealers, sportswear brands and custom resellers worldwide. Plan client collections, samples and repeat orders.",
};

export const metadata: Metadata = {
  ...solutionSeo,
  alternates: { canonical: "/solutions/" },
  openGraph: {...solutionSeo, url: "/solutions/", type: "website"},
};

type Solution = {
  title: string;
  sport?: string;
  subtitle: string;
  desc: string;
  items: string[];
  reference: { href: string; label: string };
};

const solutions: Solution[] = [
  {
    title: "Basketball Uniform Solution",
    reference: { href: "/resources/custom-basketball-uniform-manufacturer-guide/", label: "How to compare basketball uniform suppliers" },
    sport: 'Basketball',
    subtitle: "Basketball Programs for Your Clients",
    desc: "Plan reversible sets, game jerseys and team travel apparel for your basketball clients. Confirm colors, artwork, size breakdowns and sample requirements before production.",
    items: ["Custom Reversible Sets", "Shooting Shirts", "Individual Personalization", "Pro-Grade Mesh Fabrics"]
  },
  {
    title: "Soccer Uniform Solution",
    reference: { href: "/club-teamwear-program/", label: "Plan a club kit order" },
    sport: 'Soccer',
    subtitle: "Client Club Kit Planning",
    desc: "Plan home and away kits for your club and school clients. Confirm authorized sponsor artwork, sizing, approvals and the target match date before agreeing a production and shipping plan.",
    items: ["Home & Away Kit Programs", "Goalkeeper Sets", "Sponsor Logo Alignment", "140gsm Breathable Interlock"]
  },
  {
    title: "Training Wear Solution",
    reference: { href: "/best-sportswear-fabrics/", label: "Compare fabrics for training wear" },
    sport: 'Running / Training Wear',
    subtitle: "Off-Court Excellence",
    desc: "Extend a client's matchwear order into tracksuits, warm-up jackets and training tops. Confirm the coordinated range, sizing and artwork before sampling.",
    items: ["Warm-up Jackets", "Training Pants", "Lightweight Performance Tops", "Team Travel Suits"]
  },
  {
    title: "Hoodie & Jacket Solution",
    reference: { href: "/products/hoodies-jackets/", label: "Explore team hoodies and jackets" },
    subtitle: "Team Outerwear",
    desc: "Plan custom hoodies, zip-ups and jackets alongside your client's teamwear range. Confirm fabric, fit, branding and packaging requirements during project review.",
    items: ["Pullover Hoodies", "Zip-up Jackets", "Fleece Outerwear", "Vibrant Team Accents"]
  },
  {
    title: "League & Season Program",
    reference: { href: "/projects/middle-east-sports-event-program/", label: "See a multi-team event planning example" },
    sport: 'Multi-Sport League',
    subtitle: "For League Organisers Running Multiple Clubs",
    desc: "Run one league-wide kit cycle across several clubs. The league supplies the club list with a roster and size list per club, the league branding rules and the first match date; POXIOL confirms the mockup route, whether a sample is required and the production sequence before any club order is scheduled.",
    items: ["Per-Club Roster and Size Lists", "League Branding Rules Confirmed First", "Staggered Club Delivery Windows", "One Artwork Approval per Club"]
  },
  {
    title: "School & District Multi-Sport Program",
    reference: { href: "/school-teamwear/", label: "Plan a school uniform order by sport" },
    sport: 'School Teamwear',
    subtitle: "For Schools Buying Across Several Sports",
    desc: "Cover basketball, soccer, track and PE kit in one purchasing cycle. The school supplies the sport list per team, a size list per squad and the named approval contact; POXIOL confirms which items share a production window and which need separate approvals before term starts.",
    items: ["One Inquiry Across All Sports", "Per-Squad Size Lists", "Named School Approval Contact", "Term-Start Delivery Planning"]
  },
  {
    title: "Reseller Repeat-Order Program",
    reference: { href: "/projects/distributor-bulk-teamwear-program/", label: "See a distributor order example" },
    sport: 'Distributor Supply',
    subtitle: "For Resellers and Distributors Reordering",
    desc: "Keep design files, size breakdowns and production records so a repeat order reuses the approved specifications. The reseller confirms the recurring item list and the restock trigger; POXIOL confirms what is held on file and what has to be re-approved before the next batch.",
    items: ["Approved Specifications Kept on File", "Recurring Item List per Account", "Restock Trigger Confirmed per Batch", "Re-Approval Scope Stated Up Front"]
  },
  {
    title: "Teamwear Package Solution",
    reference: { href: "/products/team-accessories/", label: "Explore matching team accessories" },
    sport: 'Multi-Sport Teamwear',
    subtitle: "Full Teamwear for Ongoing Client Accounts",
    desc: "Plan a wider client range across matchwear, training wear and team apparel. Review shared artwork, product-specific specifications and future reorder requirements together.",
    items: ["Unified Color Systems", "Size-Grouped Packing", "PE & Staff Apparel", "Multi-Sport Logistics"]
  },
  {
    title: "Private Label Teamwear Solution",
    reference: { href: "/guides/oem-odm-sportswear-manufacturing-guide-for-brands/", label: "Compare OEM and ODM for your brand" },
    subtitle: "OEM / ODM Brand Support",
    desc: "Plan brand-owned or reseller collections around your downstream clients. Confirm product specifications, labels, hangtags, packaging and the sample approval process.",
    items: ["Custom Tech-Packs", "Private Labeling", "Eco-Friendly Polybags", "Volume-Based OEM Pricing"]
  }
];

const solutionsFaqs = [
  {question: "Which teamwear program should a new buyer start with?", answer: "Start from who places the order and how many teams, sports or accounts it covers. A single team, a league, a school district and a reseller each need a different brief, so the program is chosen before the product list is fixed."},
  {question: "Can one project cover several sports?", answer: "Yes. A multi-sport brief lists the sports per team together with a size list for each squad. Which items share a production window and which need separate artwork approval is confirmed before anything is scheduled."},
  {question: "How is a league-wide order coordinated?", answer: "The league supplies the club list, a roster and size list for each club, the league branding rules and the first match date. The mockup route, whether a sample is required and the production sequence are confirmed before any club order is placed."},
  {question: "Can a reseller reorder an approved design later?", answer: "Approved specifications, size breakdowns and production records are kept so a repeat order starts from the same basis. What is reused and what has to be re-approved is stated for each batch rather than assumed."},
  {question: "What should a multi-team brief include?", answer: "The team or club list, the sports and products per team, a size list per squad, artwork and branding status, the approval contact and the required in-hand date. Missing items are confirmed during the review rather than filled in for you."},
]

export default function SolutionsPage() {
  const planningDecision = publicSectionDecision('solutions-planning');

  return (
    <main className="bg-[#0A0A0A] text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': 'https://www.poxiol.com/solutions/#faq',
        mainEntity: solutionsFaqs.map(({question, answer}) => ({'@type': 'Question', name: question, acceptedAnswer: {'@type': 'Answer', text: answer}})),
      })}} />
      <RouteBreadcrumbs trail={[{name: 'Solutions', path: '/solutions/'}]} />
      <Header />
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-32 xl:px-20 text-center">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="B2B Solutions" title="Custom Teamwear Programs Built for Your Needs" subtitle="For teamwear distributors, dealers, sportswear brands and custom resellers worldwide managing ongoing client orders. Plan the first team kit, repeat orders and a broader Full Teamwear range around your client brief." dark center level="h1" />

          {planningDecision === 'QUALIFIED_EXPLANATION' ? (
            <div className="mx-auto mt-12 max-w-4xl">
              <QualifiedExplanationNotice />
            </div>
          ) : null}

          {planningDecision !== 'WITHHELD' && <div className="mt-10"><OrderPlanning mode="teamwear" /></div>}
          {planningDecision !== 'WITHHELD' ? <div className="mt-20 space-y-8 text-left">
            {solutions.map((sol) => (
              <article key={sol.title} className="grid gap-8 border-t border-white/10 py-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.2em] text-[#B6FF00] mb-4">{sol.subtitle}</p>
                  <h2 className="text-3xl font-black uppercase tracking-tight md:text-5xl">{sol.title}</h2>
                </div>
                <div>
                  <p className="mt-6 text-lg text-neutral-400 leading-relaxed">{sol.desc}</p>
                  <ul className="mt-10 grid gap-4 sm:grid-cols-2">
                    {sol.items.map(item => (
                      <li key={item} className="flex items-center gap-3 text-sm font-bold text-neutral-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#B6FF00]" /> {item}
                      </li>
                    ))}
                  </ul>
                  <Link href={sol.reference.href} className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-neutral-200 underline decoration-lime-400/50 underline-offset-4 hover:text-lime-400">
                    {sol.reference.label}
                  </Link>
                  <div className="mt-4 flex flex-wrap gap-4">
                    <PrimaryButton href={contextualInquiryHref(freeMockupHref, {product:sol.title,sport:sol.sport,source:'/solutions/'})}>Start Mockup</PrimaryButton>
                    <SecondaryButton href={contextualInquiryHref(getQuoteHref, {product:sol.title,sport:sol.sport,source:'/solutions/'})}>Get Quote</SecondaryButton>
                  </div>
                </div>
              </article>
            ))}
          </div> : null}
        </div>
      </section>

      <section className="bg-neutral-950 px-5 py-20 md:px-10 xl:px-20 border-t border-white/5">
        <div className="mx-auto max-w-4xl">
          <SectionHeading eyebrow="FAQ" title="Program Questions" dark />
          <div className="mt-12 space-y-8">{solutionsFaqs.map(faq => <div key={faq.question}><h2 className="text-xl font-black text-white">{faq.question}</h2><p className="mt-3 leading-7 text-neutral-400">{faq.answer}</p></div>)}</div>
        </div>
      </section>

      <section className="bg-neutral-950 border-t border-white/5 px-5 py-20 text-white md:px-10 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-black uppercase tracking-tight md:text-4xl">Sector and regional programmes</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-neutral-400">The same programme logic applies whether the buyer is a school, an academy or a single club. These pages carry the sector and market detail.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Link key="/custom-basketball-uniforms-for-schools/" href="/custom-basketball-uniforms-for-schools/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">Basketball for Schools</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">School basketball programmes with per-squad size lists.</p>
            </Link>
            <Link key="/custom-soccer-uniforms-for-academies/" href="/custom-soccer-uniforms-for-academies/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">Soccer for Academies</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Academy kits with squad-level reordering.</p>
            </Link>
            <Link key="/custom-volleyball-uniforms-for-schools/" href="/custom-volleyball-uniforms-for-schools/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">Volleyball for Schools</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">School volleyball programmes.</p>
            </Link>
                        <Link key="/volleyball-positions-explained/" href="/volleyball-positions-explained/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">Volleyball Positions</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Why a volleyball squad needs a second jersey colour.</p>
            </Link>
            <Link key="/team-name-ideas-for-sports-clubs/" href="/team-name-ideas-for-sports-clubs/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">Team Name Ideas</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Naming a new programme before the first kit order.</p>
            </Link>
<Link key="/custom-baseball-jerseys-for-clubs/" href="/custom-baseball-jerseys-for-clubs/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">Baseball for Clubs</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Club baseball jerseys and reorders.</p>
            </Link>
            <Link key="/youth-team-uniforms/" href="/youth-team-uniforms/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">Youth Team Uniforms</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Mixed youth and adult size ranges in one order.</p>
            </Link>
            <Link key="/custom-teamwear-new-york/" href="/custom-teamwear-new-york/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">New York Buyers</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Programmes planned for United States buyers.</p>
            </Link>
            <Link key="/custom-soccer-kits-london/" href="/custom-soccer-kits-london/" className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10">
              <h3 className="text-lg font-black uppercase tracking-tight text-lime-400">London Clubs</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Soccer kits planned for United Kingdom buyers.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-neutral-900 px-5 py-20 md:px-10 text-center border-y border-white/5">
        <h2 className="text-3xl font-black uppercase md:text-5xl">Ready to Start Your Program?</h2>
        <p className="mt-6 text-neutral-400 max-w-2xl mx-auto text-lg">Share your client program, product range, estimated quantities and target dates. Start with a project discussion; sample, price and production details are confirmed separately.</p>
        <div className="mt-10">
          <PrimaryButton href="/contact/">Connect With A Specialist</PrimaryButton>
        </div>
      </section>
      <section className="bg-neutral-950 px-5 pb-20 md:px-10 xl:px-20">
        <div className="mx-auto max-w-4xl border-t border-white/10 pt-10">
          <h2 className="text-sm font-black uppercase tracking-widest text-white/50">Planning by destination</h2>
          <ul className="mt-5 grid gap-3 text-sm md:grid-cols-2">
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/custom-basketball-jerseys-melbourne/">Basketball jerseys for Melbourne teams</a></li>
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/soccer-jersey-supplier-australia/">Soccer jerseys for Australian clubs</a></li>
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/soccer-teamwear-supplier-usa/">Soccer teamwear for US buyers</a></li>
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/soccer-teamwear-supplier-uk/">Football kits for UK clubs</a></li>
          </ul>
        </div>
      </section>
<Footer />
    </main>
  );
}
