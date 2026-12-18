import Link from "next/link";
import { Header, Footer, SectionHeading } from "@/components/ui";
import StructuredData, { generateFaqSchema } from "@/components/seo/StructuredData";
import { createPageMetadata, PRESERVED_ROOT_TWITTER_METADATA } from "@/lib/seo/page-metadata";
import RouteBreadcrumbs from "@/components/seo/RouteBreadcrumbs";

export const metadata = createPageMetadata({
  title: "POXIOL vs Wooter: Custom Teamwear Routes Compared | POXIOL",
  description: "Wooter's self-serve, published-price model compared with POXIOL's specification-led OEM/ODM route, on the dimensions that decide what actually arrives.",
  canonical: "/guides/poxiol-vs-wooter-custom-teamwear/",
  metadata: { twitter: PRESERVED_ROOT_TWITTER_METADATA },
});

const faqs = [
  {
    question: "Is POXIOL cheaper than Wooter?",
    answer: "The two do not price the same way, so a like-for-like number is not available from either website. Wooter publishes per-piece prices by quantity band. POXIOL builds a quotation from the specification, the quantity structure and the decoration for the project, and does not publish unit prices. A fair comparison puts the same fabric specification, the same garment set and the same roster in front of both.",
  },
  {
    question: "Can POXIOL match a published lead time?",
    answer: "POXIOL does not publish a lead-time guarantee, and it would be misleading to claim a match to another company's advertised window. Sample availability and production scheduling are confirmed after the design, materials, quantity, size breakdown and destination are reviewed. A published lead time and a confirmed schedule are different objects: one is a marketing statement, the other is a date attached to your order.",
  },
  {
    question: "Can I order a single uniform from POXIOL?",
    answer: "Order quantity depends on the product format and the project requirements. A club kit, a school programme and a reseller's range are structured differently, so the quantity structure is confirmed in the quotation rather than published as a fixed figure. If you need a single piece, say so in the brief and it will be answered against the format you are asking for.",
  },
  {
    question: "I already have a design from another supplier. Can it be produced here?",
    answer: "Yes, if you own or are authorised to use everything in it. That means the artwork, any club, league or sponsor marks, and the right to reproduce the design. A reference image is enough to start a review; a specification with construction and measurements is what makes it an OEM brief. Marks owned by a third party need that party's authorisation, and POXIOL does not produce them without it.",
  },
  {
    question: "Is this comparison independent?",
    answer: "No. This page is published by POXIOL, and that is the reason it is written the way it is. Wooter's figures are quoted from its own public pages on the dates shown, not measured by us, and the section on where Wooter is the better choice is included because a one-sided comparison is not worth reading. POXIOL's side of the comparison describes structure and process rather than prices, minimums or lead times, because those are only meaningful against a specific project.",
  },
];

const wooterFacts = [
  {
    item: "Published per-piece pricing",
    statement: "Prices are listed on the page by quantity band, from a single v-neck jersey at $67.49 in the 1–9 band down to $16.99 in the 1,001+ band.",
    source: "wooter.com/guides/custom-made-basketball-jerseys",
    pageDate: "updated December 3, 2026",
  },
  {
    item: "Published package pricing",
    statement: "A full basketball uniform package is listed from $89.98 in the 1–9 band down to $30.58 in the 1,001+ band.",
    source: "wooter.com/guides/custom-basketball-team-uniforms",
    pageDate: "updated December 4, 2026",
  },
  {
    item: "Stated production window",
    statement: "Three to four weeks is stated, with three weeks described as the average. Rush production of one to two weeks is offered at additional cost.",
    source: "wooter.com/guides/custom-made-basketball-jerseys",
    pageDate: "updated December 3, 2026",
  },
  {
    item: "Design service",
    statement: "Design is described as free, with a design returned within one to two business days.",
    source: "wooter.com/guides/custom-basketball-team-uniforms",
    pageDate: "updated December 4, 2026",
  },
  {
    item: "Order minimum",
    statement: "A minimum of one piece is stated on most products.",
    source: "wooter.com/guides/custom-made-basketball-jerseys",
    pageDate: "updated December 3, 2026",
  },
  {
    item: "Range size",
    statement: "More than 500 styles are referenced.",
    source: "wooter.com/guides/custom-basketball-team-uniforms",
    pageDate: "updated December 4, 2026",
  },
  {
    item: "Self-reported scale",
    statement: "18,000+ teams, 100,000+ athletes and 2,000+ five-star reviews are stated on the pages. These are Wooter's own figures and have not been independently verified.",
    source: "wooter.com/guides/custom-basketball-team-uniforms",
    pageDate: "updated December 4, 2026",
  },
  {
    item: "Its own comparison framing",
    statement: "Wooter publishes comparison tables that rank itself first and list Boombah, Custom Ink, Champro and Nike Team as alternatives. That is a citation asset in its own right, and it is a model worth understanding regardless of which supplier you choose.",
    source: "wooter.com/guides/custom-basketball-team-uniforms",
    pageDate: "updated December 4, 2026",
  },
];

const dimensions = [
  {
    axis: "How a design becomes a garment",
    wooter: "A template-driven flow: you choose a style, apply your artwork and the design is returned ready to order.",
    poxiol: "A specification-led flow: construction, materials, measurements and decoration are agreed, then built to that record.",
    decides: "Whether you need a good-looking kit quickly, or a garment that can be reproduced to a written standard.",
  },
  {
    axis: "Pricing model",
    wooter: "Published unit prices by quantity band, visible before you speak to anyone.",
    poxiol: "Quotation built from specification, quantity structure and decoration; development and volume are quoted separately.",
    decides: "How much certainty you get before contact, and how much comparability you get between suppliers.",
  },
  {
    axis: "Order structure",
    wooter: "Self-serve ordering with a stated single-piece minimum on most products.",
    poxiol: "Quantity structure confirmed per project, because club programmes, school orders and reseller ranges are built differently.",
    decides: "Whether a one-off or a programme fits the route.",
  },
  {
    axis: "Pattern and design ownership",
    wooter: "The design is produced inside a template system.",
    poxiol: "Who supplied the design and who owns the pattern is written down before development starts.",
    decides: "What you can take with you later, and to whom.",
  },
  {
    axis: "Sampling",
    wooter: "Design proof before ordering; physical sampling is not the centre of the model.",
    poxiol: "A physical sample is a normal stage, and the approval is recorded against the piece that was approved.",
    decides: "Whether fit and colour are judged on a screen or on a garment.",
  },
  {
    axis: "Roster and team-level control",
    wooter: "Order-level handling of names and numbers.",
    poxiol: "Roster reconciliation — sizes, names, numbers and team codes — is a named step before cutting.",
    decides: "How much of a large multi-team order is checked before production rather than after delivery.",
  },
  {
    axis: "Multi-sport and multi-team programmes",
    wooter: "Broad catalogue across many sports, ordered per team or per individual.",
    poxiol: "A club or school programme can be planned across sports, seasons and label requirements in one specification set.",
    decides: "Whether the buying unit is a single team or an organisation with several.",
  },
  {
    axis: "Channel role",
    wooter: "Primarily a direct-to-team and direct-to-individual route.",
    poxiol: "Built for distributors, dealers and brands that resell, including private label and packaging.",
    decides: "Whether you are buying for your own team or for your own customers.",
  },
  {
    axis: "Reorder continuity",
    wooter: "Reorder against the stored design and the account's order record.",
    poxiol: "Reorder against the approved specification plus a sealed reference piece from the approved batch.",
    decides: "Whether next season's batch matches this season's, in colour and in hand feel.",
  },
  {
    axis: "Quality documentation",
    wooter: "Standard production quality process; criteria are not published per project.",
    poxiol: "Inspection criteria are agreed before production and the check is recorded per batch.",
    decides: "What evidence exists if a dispute arises after delivery.",
  },
];

export default function PoxiolVsWooterPage() {
  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black">
      <StructuredData data={[generateFaqSchema(faqs)]} />
      <RouteBreadcrumbs trail={[{ name: "Guides", path: "/guides/" }, { name: "POXIOL vs Wooter", path: "/guides/poxiol-vs-wooter-custom-teamwear/" }]} />
      <Header />

      {/* Hero */}
      <section className="border-b border-white/5 bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-4xl">
          <SectionHeading
            level="h1"
            eyebrow="Supplier Comparison"
            title="POXIOL vs Wooter: two custom teamwear routes"
            subtitle="One publishes its prices and lets you order in a few clicks. The other builds to a specification and quotes per project. They are not competing for the same order, and this page explains which one fits yours."
            dark
            center
          />
          <p className="mx-auto mt-10 max-w-3xl text-center text-sm leading-7 text-neutral-500">
            Wooter figures quoted below are its own published statements, read on 2026-12-18 from the pages linked in each row, and dated on those pages as shown. They were not measured by POXIOL and can change without notice. POXIOL does not publish unit prices, minimum quantities or lead-time guarantees.
          </p>
        </div>
      </section>

      {/* Quick answer */}
      <section className="border-b border-white/5 bg-neutral-900 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">The short answer</h2>
          <div className="mt-10 space-y-6 text-lg leading-relaxed text-neutral-400">
            <p>
              <strong className="text-white">Wooter is a self-serve ordering route.</strong> Prices are published by quantity band, the design work is included, a single piece can be ordered, and the whole transaction happens without a conversation. For an individual, a small club or anyone who wants to see a number before making contact, that is a genuinely strong offer, and a specification-led factory cannot replicate it.
            </p>
            <p>
              <strong className="text-white">POXIOL is a specification-led production route.</strong> There is no published unit price, because the price depends on the fabric, the construction, the decoration and the quantity structure you choose. What you get instead is the thing a template flow cannot give you: a written specification, a physical sample approved against it, a pattern whose ownership is agreed, roster-level checking, and a reorder that repeats the batch rather than reinterpreting a description.
            </p>
            <p>
              The decision is not about which is better. It is about whether the order needs a garment that can be re-made to a standard, and whether the buying organisation needs a supplier it can hold to a record.
            </p>
          </div>
        </div>
      </section>

      {/* Wooter's published facts */}
      <section className="border-b border-white/5 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">What Wooter publishes about itself</h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-400">
            These are quoted rather than paraphrased, because a comparison that softens the numbers on the other side is not a comparison. Each row names the page it came from and the update date printed on that page.
          </p>
          <div className="mt-12 overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Item</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">What its page states</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Source and page date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-400">
                {wooterFacts.map((fact) => (
                  <tr key={fact.item} className="align-top">
                    <td className="px-6 py-5 font-bold text-white">{fact.item}</td>
                    <td className="px-6 py-5">{fact.statement}</td>
                    <td className="px-6 py-5 text-xs leading-6 text-neutral-500">
                      {fact.source}
                      <br />
                      {fact.pageDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-8 text-sm leading-7 text-neutral-500">
            Prices are quoted in US dollars as printed on those pages. They are tier prices for a stated quantity band, not a quotation for any specific order, and applicable taxes, shipping and decoration details are governed by Wooter&rsquo;s own terms.
          </p>
        </div>
      </section>

      {/* Ten dimensions */}
      <section className="border-b border-white/5 bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">Ten dimensions that actually decide the order</h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-400">
            Price and lead time are the two numbers buyers compare first, and they are the two numbers that matter least when something goes wrong. These are the dimensions that determine what arrives.
          </p>
          <div className="mt-12 overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Dimension</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Wooter route</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">POXIOL route</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">What it decides</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-400">
                {dimensions.map((row) => (
                  <tr key={row.axis} className="align-top">
                    <td className="px-6 py-5 font-bold text-white">{row.axis}</td>
                    <td className="px-6 py-5">{row.wooter}</td>
                    <td className="px-6 py-5">{row.poxiol}</td>
                    <td className="px-6 py-5 text-neutral-500">{row.decides}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* When Wooter wins */}
      <section className="border-b border-white/5 bg-lime-400 px-5 py-20 text-black md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight md:text-4xl">When Wooter is the better choice</h2>
          <p className="mt-6 text-lg font-bold leading-relaxed">
            There are situations where choosing POXIOL would be the wrong decision, and pretending otherwise would make the rest of this page worthless.
          </p>
          <ul className="mt-10 space-y-5">
            {[
              "You want to see a price before you speak to anyone. Published tier pricing does that; a project quotation cannot.",
              "You need one piece, or a handful, and no repeat order is planned.",
              "You are an individual or a fan buying for yourself, rather than an organisation buying for a roster.",
              "You want the design produced for you quickly and are happy to work inside a template system.",
              "You need the order to complete without a review call, a sample round or a specification document.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-4 text-base font-bold leading-7">
                <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-black" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* When POXIOL wins */}
      <section className="border-b border-white/5 bg-neutral-900 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400 md:text-4xl">When POXIOL is the better choice</h2>
          <p className="mt-6 text-lg leading-relaxed text-neutral-400">
            The reverse list, in the same spirit: these are the conditions under which a specification-led route earns the extra review time it asks for.
          </p>
          <ul className="mt-10 space-y-5">
            {[
              "The kit will be reordered. A written specification plus a sealed reference piece is what makes the second batch match the first.",
              "You are buying for a club, school or academy with several teams, and the roster has to be reconciled before cutting rather than after delivery.",
              "You resell. Private label, packaging and a range that carries your own identity are a different workflow from ordering a team kit.",
              "The garment has to meet a requirement, not a look: a specific fabric behaviour, a fit block, a construction detail that a template cannot express.",
              "You need to know who owns the design and the pattern before development begins, because you intend to keep using it.",
              "You want the inspection criteria written down before production, and a record of the check afterwards.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-4 text-base leading-7 text-neutral-300">
                <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-10 text-lg leading-relaxed text-neutral-400">
            If most of that list sounds like your project, the next useful read is{" "}
            <Link href="/oem-odm/" className="font-bold text-lime-400 underline underline-offset-4 hover:text-white">how OEM and ODM differ, and who owns what</Link>.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">Questions this comparison raises</h2>
          <div className="mt-12 space-y-10">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="text-xl font-black text-white">{faq.question}</h3>
                <p className="mt-4 text-lg leading-relaxed text-neutral-400">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="border-t border-white/10 bg-neutral-950 px-5 pb-20 md:px-10 xl:px-20">
        <div className="mx-auto max-w-4xl pt-10">
          <h2 className="text-sm font-black uppercase tracking-widest text-white/50">Next step</h2>
          <ul className="mt-5 grid gap-3 text-sm md:grid-cols-2">
            <li><Link className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/oem-odm/">OEM vs ODM: who owns the design and the pattern</Link></li>
            <li><Link className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/products/basketball-uniforms/">Custom Basketball Uniforms: how the garment is built</Link></li>
            <li><Link className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/fabric-guide/">Fabric Guide: verification before bulk production</Link></li>
            <li><Link className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/sample-order/">How sampling works before bulk production</Link></li>
            <li><Link className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/quality-control-process/">Quality control and inspection records</Link></li>
            <li><Link className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/guides/">All teamwear buying guides</Link></li>
          </ul>
        </div>
      </section>

      <Footer />
    </main>
  );
}
