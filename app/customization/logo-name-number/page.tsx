import { createPageMetadata } from "@/lib/seo/page-metadata";
import Link from "next/link";
import { Header, Footer, SectionHeading, PrimaryButton, freeMockupHref } from "@/components/ui";
import { getApprovedClaimWording } from "@/lib/governance/claims";
import RouteBreadcrumbs from "@/components/seo/RouteBreadcrumbs";

const route = "/customization/logo-name-number/";
export const metadata = createPageMetadata({
  title: "Custom Logos, Names & Numbers | POXIOL Teamwear",
  description: "Prepare a jersey mockup with crest artwork, sponsor placement, player names and numbers. Check a sample roster row before approving the team order.",
  canonical: "https://www.poxiol.com/customization/logo-name-number/",
});

const linkStyle = "font-semibold text-[#B6FF00] underline decoration-lime-400/50 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-offset-4";

export default function LogoNameNumberPage() {
  return (
    <main className="bg-[#0A0A0A] text-white">
      <RouteBreadcrumbs trail={[{name: "Customization", path: "/customization/"}, {name: "Logos, Names & Numbers", path: route}]} />
      <Header />
      <section className="bg-neutral-950 px-5 pb-20 pt-14 md:py-20 xl:px-20">
        <div className="mx-auto max-w-5xl">
          <SectionHeading eyebrow="Branding" title="Logo, Name & Number Customization" subtitle={getApprovedClaimWording("decoration-placement-review")} dark center level="h1" />

          <section aria-labelledby="roster-example" className="overflow-hidden rounded-3xl border border-white/15 bg-white/[0.035] md:grid md:grid-cols-[32%_1fr]">
            <div aria-hidden="true" className="flex items-center justify-center gap-5 border-b border-white/10 bg-neutral-900 py-6 md:flex-col md:gap-2 md:border-b-0 md:border-r">
              <span className="text-xl font-black tracking-[0.2em] text-white md:text-2xl">SAMPLE</span>
              <span className="text-6xl font-black leading-none tracking-tight text-[#B6FF00] md:text-9xl">07</span>
            </div>
            <div className="p-5 sm:p-8 md:p-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#B6FF00]">Example roster entry</p>
              <h2 id="roster-example" className="mt-3 text-2xl font-black leading-tight md:text-3xl">Check one jersey before approving the full roster</h2>
              <p className="mt-4 leading-7 text-neutral-300">For a home jersey in size M, enter SAMPLE as the back name and 07 as the number. Format the number column as text so 07 stays 07 when you export the file.</p>
              <p className="mt-3 leading-7 text-neutral-300">Match the spelling, number and size to the mockup. Use a separate row for an away shirt or a goalkeeper kit if the artwork changes.</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                <PrimaryButton href={freeMockupHref}>Start Your Design</PrimaryButton>
                <a className={linkStyle} href="/contact/?product=Name+and+Number+Printing&source=%2Fcustomization%2Flogo-name-number%2F#contact-form">Ask about numbering before sending a roster</a>
                <Link className={linkStyle} href="/blog/custom-team-uniform-roster-checklist/">Review the roster checklist</Link>
              </div>
            </div>
          </section>

          <div className="mt-14 grid gap-x-12 gap-y-9 md:grid-cols-2">
            <section>
              <h2 className="text-xl font-black uppercase text-[#B6FF00]">Crest and sponsor artwork</h2>
              <p className="mt-3 leading-7 text-neutral-300">Share the club crest, sponsor logos and color references. Include vector artwork if available. Identify which logo version goes on each shirt color.</p>
            </section>
            <section>
              <h2 className="text-xl font-black uppercase text-[#B6FF00]">Names and numbers</h2>
              <p className="mt-3 leading-7 text-neutral-300">Send the exact lettering, including accents and capitalization, and a font reference. Check the longest name on the smallest shirt in the order.</p>
            </section>
            <section>
              <h2 className="text-xl font-black uppercase text-[#B6FF00]">Placement and dimensions</h2>
              <p className="mt-3 leading-7 text-neutral-300">Mark the chest, back, sleeve or shorts on a front and back sketch. Give artwork widths with units and specify left or right from the wearer’s perspective.</p>
              <Link href="/guides/sublimation-printing-guide/" className={linkStyle + " mt-3 inline-block"}>Check artwork and print proofs</Link>
            </section>
            <section>
              <h2 className="text-xl font-black uppercase text-[#B6FF00]">Fabric and print method</h2>
              <p className="mt-3 leading-7 text-neutral-300">{getApprovedClaimWording("sublimation-comparison")}</p>
              <Link href="/how-sublimation-printing-works-for-teamwear/" className={linkStyle + " mt-3 inline-block"}>How sublimation works on teamwear</Link>
            </section>
            <section>
              <h2 className="text-xl font-black uppercase text-[#B6FF00]">Lettering that stays legible</h2>
              <p className="mt-3 leading-7 text-neutral-300">Legibility is decided by contrast and by finished size, not by font choice alone. A number reads from a distance when it sits on a clean ground; put the same number over a busy graphic and the outline that makes it recognisable disappears. Check each garment colour separately, because a mark approved on a light shirt is not automatically approved on a dark one.</p>
              <p className="mt-3 leading-7 text-neutral-300">Name length matters more than name font. Test the longest surname in the roster on the smallest shirt being ordered, at the finished width you actually want, and confirm the curve across the shoulders reads the way you expect before the file leaves your desk.</p>
            </section>
            <section>
              <h2 className="text-xl font-black uppercase text-[#B6FF00]">Roster columns that cause errors</h2>
              <p className="mt-3 leading-7 text-neutral-300">Most roster corrections come from four columns: leading zeros in the number, capitalisation in the name, a size column that mixes jersey size with shorts size, and a team column left blank on a multi-team order. Keep the number column as text, use one column per garment size, and give every row a team reference so a mixed order can be sorted before printing rather than after.</p>
              <p className="mt-3 leading-7 text-neutral-300">Spell personalisation exactly as it should appear, including accents and punctuation, and mark any row that is a spare. A spare is a real garment that also needs the right name and number, and it is the row most often copied without its name being changed.</p>
            </section>
          </div>

          <section aria-labelledby="approval-sequence" className="mt-14 rounded-3xl border border-white/15 bg-white/[0.035] p-6 md:p-10">
            <h2 id="approval-sequence" className="text-2xl font-black">How a name and number approval usually runs</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              <div>
                <h3 className="text-lg font-black text-[#B6FF00]">1. Artwork and placement</h3>
                <p className="mt-2 leading-7 text-neutral-300">Send the vector crest, sponsor files and colour references with the front and back sketch marked for chest, back, sleeve and shorts. Placement is confirmed from the wearer’s perspective so there is no left-right disagreement at printing.</p>
              </div>
              <div>
                <h3 className="text-lg font-black text-[#B6FF00]">2. Mockup review</h3>
                <p className="mt-2 leading-7 text-neutral-300">Check the mockup against the sketch rather than against memory: mark sizes, positions, colours and the two roster rows that are most likely to be wrong. What you approve here is what the roster file is checked against later.</p>
              </div>
              <div>
                <h3 className="text-lg font-black text-[#B6FF00]">3. Roster sign-off</h3>
                <p className="mt-2 leading-7 text-neutral-300">Approve the roster as a file, not as a conversation. Confirm the row count per team, that no personalisation is blank, and that any late substitution has been applied to the file itself so the approved version and the printed version are the same document.</p>
              </div>
            </div>
          </section>
        </div>
      </section>
      <Footer />
    </main>
  );
}
