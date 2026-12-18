import Link from "next/link";
import { Header, Footer, SectionHeading, PrimaryButton } from "@/components/ui";
import StructuredData, { generateFaqSchema } from "@/components/seo/StructuredData";
import { fabricGuideSchema } from "@/lib/seo-data";
import { fabricDatabase } from "@/lib/fabrics";
import { createPageMetadata, PRESERVED_ROOT_TWITTER_METADATA } from "@/lib/seo/page-metadata";
import RouteBreadcrumbs from "@/components/seo/RouteBreadcrumbs";

export const metadata = createPageMetadata({
  title: "Sportswear Fabric Guide: Mesh, Interlock & More | POXIOL",
  description: "Compare mesh, interlock, bird eye, quick-dry polyester and spandex fabrics by breathability, stretch, durability and printing fit for custom teamwear.",
  canonical: "/fabric-guide/",
  metadata: { twitter: PRESERVED_ROOT_TWITTER_METADATA },
});

const faqs = [
  { question: "What fabric is best for basketball uniforms?", answer: "Mesh fabric, quick-dry polyester and interlock fabric are commonly used for basketball uniforms because they provide breathability, comfort and good printing results." },
  { question: "What fabric is best for soccer jerseys?", answer: "Interlock fabric, bird eye fabric and quick-dry polyester are popular choices for soccer jerseys." },
  { question: "What fabric works best with sublimation printing?", answer: "Polyester-based fabrics are best for sublimation printing because the dye bonds well with polyester fibers." },
  { question: "Is mesh fabric good for sports uniforms?", answer: "Yes. Mesh fabric is breathable and lightweight, making it suitable for basketball, training wear and warm-weather sportswear." },
  { question: "What is moisture-wicking fabric?", answer: "Moisture-wicking fabric helps move sweat away from the body to improve comfort during sports activity." },
  { question: "Can I choose fabric before production?", answer: "Yes. POXIOL can recommend fabric options before sample or bulk production." },
  { question: "Is spandex good for teamwear?", answer: "Spandex blends are useful for sportswear that requires flexibility and movement, such as volleyball and training apparel." },
  { question: "Do you provide fabric recommendations?", answer: "Yes. POXIOL recommends fabric based on sport type, printing method, design requirements and target use." },
  { question: "What is the difference between mesh and interlock fabric?", answer: "Mesh is an open knit with visible holes that lets air move through the garment. Interlock is a denser double knit with a smooth, uniform surface. Both are polyester knits and both accept sublimation printing." },
  { question: "Is mesh or interlock better for basketball uniforms?", answer: "Both are used for basketball uniforms. Mesh suits a garment where airflow matters most, while interlock suits a garment that needs a smooth surface for fine print detail. The choice is confirmed against the fabric reference for the project." },
  { question: "Will the fabric deform after washing?", answer: "Most sportswear knits hold their shape under normal laundering, and the failures that do appear usually come from heat and from elastic ageing rather than from washing itself. Recovery is what to judge: stretch a washed swatch and see whether it returns to its original size. A blend that stays stretched after repeated washing will show the same behaviour in the finished kit, and drying temperature is the variable that accelerates it." },
  { question: "Can I get fabric cards before ordering?", answer: "Yes. A physical fabric card is the only reliable reference for hand feel, surface texture and colour on the actual base cloth. Photographs do not carry those properties, and screens differ. Cards are used to narrow the choice, and the final approval is still taken on a print trial of the chosen design on the chosen cloth." },
  { question: "Can one kit use two different fabrics?", answer: "Yes, and many designs do: a mesh body with an interlock panel, or a stretch side panel on a woven-look body. The constraint is decoration rather than construction. Where two cloths meet, a gradient or a fine line crossing the join can shift, because the same print reads differently on an open knit and on a dense one. Place those elements away from the join or approve them on a printed sample." },
  { question: "How do I handle colour differences between the print and the fabric card?", answer: "Treat them as two different things and approve the one you will actually receive. A fabric card shows dyed yarn colour; sublimation printing puts colour onto a polyester surface, so an exact match to a dyed card is not the right target. Approve the design colour on a print trial of the real artwork on the real base cloth, and keep that printed piece as the reference for later reorders." },
];

// FAQPage schema is generated from the same array the page renders, so the
// structured data can never drift from the visible questions.
const fabricGuideGraph = (fabricGuideSchema as { "@graph": Record<string, unknown>[] })["@graph"].map(
  (node) =>
    node["@type"] === "FAQPage"
      ? { ...generateFaqSchema(faqs), "@id": node["@id"] }
      : node,
);

const fabricGuidePageSchema = { ...fabricGuideSchema, "@graph": fabricGuideGraph };

export default function FabricGuidePage() {
  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black">
      <StructuredData data={fabricGuidePageSchema} />
      <RouteBreadcrumbs trail={[{name: 'Fabric Guide', path: '/fabric-guide/'}]} />
      <Header />
      
      {/* Hero Section */}
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20 border-b border-white/5">
        <div className="mx-auto max-w-4xl">
          <SectionHeading level="h1"
            eyebrow="Technical Database" 
            title="Sportswear Fabric Guide For Custom Teamwear" 
            subtitle="Performance starts with the right material. Our comprehensive guide helps you select the perfect fabric for your custom sports project based on breathability, durability, and printing needs."
            dark
            center
          />
          
          <div className="mt-20 prose prose-invert prose-lime max-w-none text-lg leading-relaxed text-neutral-400">
            <h2 className="text-2xl font-black uppercase tracking-tight text-white">Why Fabric Selection Matters</h2>
            <p>
              Different sports require different levels of breathability, stretch, durability, moisture management and printing compatibility. POXIOL helps clubs, schools, distributors and sports brands select suitable fabrics for basketball uniforms, soccer kits, baseball jerseys, volleyball uniforms, rugby teamwear, running apparel and esports jerseys.
            </p>
            <ul className="mt-8 grid grid-cols-2 gap-4">
              {["Player comfort", "Breathability", "Sweat management", "Durability", "Stretch and mobility", "Printing quality", "Teamwear appearance", "Long-term performance"].map(item => (
                <li key={item} className="flex items-center text-sm font-bold text-white m-0">
                  <span className="mr-2 h-1.5 w-1.5 rounded-full bg-lime-400"></span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Fabric Database Section */}
      <section className="bg-neutral-900 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400 text-center">Core Performance Fabrics</h2>
          <div className="mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {fabricDatabase.map((fabric) => (
              <div key={fabric.name} className="flex flex-col rounded-3xl border border-white/10 bg-white/5 p-8 transition hover:border-lime-400/30">
                <h3 className="text-2xl font-black uppercase tracking-tight text-white">{fabric.name}</h3>
                
                <div className="mt-8">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-500">Technical Specs</h4>
                  <div className="mt-4 grid grid-cols-2 gap-y-4 text-xs font-bold">
                    <div><span className="text-neutral-500 block uppercase tracking-widest text-[9px]">Breathability</span> {fabric.breathability}</div>
                    <div><span className="text-neutral-500 block uppercase tracking-widest text-[9px]">Stretch</span> {fabric.stretch}</div>
                    <div><span className="text-neutral-500 block uppercase tracking-widest text-[9px]">Durability</span> {fabric.durability}</div>
                    <div><span className="text-neutral-500 block uppercase tracking-widest text-[9px]">Sublimation</span> {fabric.sublimation}</div>
                  </div>
                </div>

                <div className="mt-8">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-500">Key Features</h4>
                  <ul className="mt-4 space-y-2">
                    {fabric.features.map(feature => (
                      <li key={feature} className="flex items-center text-sm font-bold text-neutral-300">
                        <span className="mr-2 h-1 w-1 rounded-full bg-lime-400"></span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-auto pt-8">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-500">Recommended For</h4>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {fabric.bestFor.map(item => (
                      <span key={item} className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-neutral-500">{item}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20 border-y border-white/5">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-black uppercase tracking-tight text-white">Fabric Comparison Matrix</h2>
          <div className="mt-12 overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Fabric Type</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400 text-center">Airflow</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400 text-center">Flex</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400 text-center">Life</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Printing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {fabricDatabase.map((fabric) => (
                  <tr key={fabric.name}>
                    <td className="px-6 py-4 font-bold text-white whitespace-nowrap">{fabric.name}</td>
                    <td className="px-6 py-4 text-center text-neutral-400">{fabric.breathability}</td>
                    <td className="px-6 py-4 text-center text-neutral-400">{fabric.stretch}</td>
                    <td className="px-6 py-4 text-center text-neutral-400">{fabric.durability}</td>
                    <td className="px-6 py-4 text-xs text-neutral-500">{fabric.sublimation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Mesh vs Interlock */}
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20 border-t border-white/5">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">Mesh vs Interlock</h2>
          <p className="mt-6 text-lg leading-relaxed text-neutral-400">These are the two fabrics buyers ask about most often. Both are polyester knits and both accept sublimation; the choice follows the garment and the decoration rather than a ranking.</p>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm md:text-base">
              <thead>
                <tr className="border-b border-white/15">
                  <th className="py-4 pr-4 font-black text-white">Property</th>
                  <th className="py-4 pr-4 font-black text-white">Mesh</th>
                  <th className="py-4 font-black text-white">Interlock</th>
                </tr>
              </thead>
              <tbody className="text-neutral-400">
                <tr className="border-b border-white/5 align-top">
                  <td className="py-4 pr-4 font-bold text-neutral-200">Air movement</td>
                  <td className="py-4 pr-4">Open knit structure with visible holes; air passes through the fabric itself</td>
                  <td className="py-4">Denser knit; breathability comes from the yarn and the garment construction</td>
                </tr>
                <tr className="border-b border-white/5 align-top">
                  <td className="py-4 pr-4 font-bold text-neutral-200">Surface</td>
                  <td className="py-4 pr-4">Textured mesh hand feel</td>
                  <td className="py-4">Smooth, uniform surface</td>
                </tr>
                <tr className="border-b border-white/5 align-top">
                  <td className="py-4 pr-4 font-bold text-neutral-200">Fine print detail</td>
                  <td className="py-4 pr-4">Very fine lines and small text are limited by the open structure</td>
                  <td className="py-4">Holds fine lines, small text and crisp edges</td>
                </tr>
                <tr className="border-b border-white/5 align-top">
                  <td className="py-4 pr-4 font-bold text-neutral-200">Shape retention</td>
                  <td className="py-4 pr-4">Mechanical give from the open structure</td>
                  <td className="py-4">Holds its shape with less mechanical give</td>
                </tr>
                <tr className="align-top">
                  <td className="py-4 pr-4 font-bold text-neutral-200">Common garments</td>
                  <td className="py-4 pr-4">Basketball uniforms, training wear, warm-weather teamwear</td>
                  <td className="py-4">Soccer jerseys, polo-style teamwear, garments needing crisp logos</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-8 text-sm leading-7 text-neutral-500">The fabric reference, mass per area and construction for your order are confirmed for the specific project rather than published as a fixed specification.</p>
        </div>
      </section>

      {/* Sport to Fabric */}
      <section className="bg-neutral-900 px-5 py-20 md:px-10 md:py-28 xl:px-20 border-t border-white/5">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">Which fabric suits which sport?</h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-400">The same polyester knit behaves differently depending on the sport, the contact level and how much print detail the design carries. The pairing below is the starting point we open every project from, not a fixed rule.</p>
          <div className="mt-12 overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Sport</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Usual first choice</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Why it is chosen</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Watch for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-400">
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Basketball</td>
                  <td className="px-6 py-5">Mesh, quick-dry polyester</td>
                  <td className="px-6 py-5">Air movement matters most over a full court game, and the garment is worn loose</td>
                  <td className="px-6 py-5">Very fine lines and small lettering lose definition on an open knit</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Soccer</td>
                  <td className="px-6 py-5">Interlock, bird eye</td>
                  <td className="px-6 py-5">Crests, sponsor marks and fine print need a smooth surface that holds edges</td>
                  <td className="px-6 py-5">A dense knit needs the airflow designed into the garment, not the cloth alone</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Baseball and softball</td>
                  <td className="px-6 py-5">Interlock for jersey bodies, heavier knit for pants</td>
                  <td className="px-6 py-5">Button plackets, piping and small chest marks need stability and a clean seam</td>
                  <td className="px-6 py-5">Jersey and pants are separate developments; do not assume one cloth covers both</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Volleyball</td>
                  <td className="px-6 py-5">Interlock, spandex blend</td>
                  <td className="px-6 py-5">Repeated overhead movement and a close fit reward stretch recovery</td>
                  <td className="px-6 py-5">Recovery after stretch matters more than the initial stretch</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Rugby</td>
                  <td className="px-6 py-5">Heavier interlock, reinforced knit</td>
                  <td className="px-6 py-5">Contact and ground work put load on seams and shoulders</td>
                  <td className="px-6 py-5">A light garment that looks right will fail at the seam first</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Running and training</td>
                  <td className="px-6 py-5">Bird eye, quick-dry polyester, mesh panels</td>
                  <td className="px-6 py-5">Weight and drying time matter more than print detail</td>
                  <td className="px-6 py-5">Panel joins are the first place a light knit distorts</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Esports</td>
                  <td className="px-6 py-5">Interlock with spandex blend</td>
                  <td className="px-6 py-5">Large graphic areas and seated posture reward a smooth print surface</td>
                  <td className="px-6 py-5">A seated fit differs from a standing fit; check both</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Verify fabric before bulk */}
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20 border-t border-white/5">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">How to verify a fabric before bulk production</h2>
          <p className="mt-6 text-lg leading-relaxed text-neutral-400">A fabric name on a quotation is not a specification. These are the checks a buyer can run before committing a program, in the order that catches the most expensive mistakes first.</p>
          <ol className="mt-12 space-y-8">
            {[
              {
                title: "Ask for a fabric card, not a photo",
                body: "A swatch you can hold tells you hand feel, drape and surface texture. A photograph tells you colour only. Ask for the card of the exact base cloth proposed for your order, not a generic sample set."
              },
              {
                title: "Put the print on the same base cloth",
                body: "Sublimation changes the surface it lands on. Ask for a print trial on the identical base cloth in the identical colourway, then judge fine lines, gradient steps and edge sharpness on that piece rather than on a printed paper proof."
              },
              {
                title: "Compare mass per area against the stated specification",
                body: "Ask what unit of mass the specification refers to, then have the sample measured on the same basis. A number quoted without its unit and its measuring basis cannot be checked, and two suppliers can quote the same figure on different bases."
              },
              {
                title: "Wash the swatch before you trust it",
                body: "Launder the printed swatch the way the team will launder the garment. Look for colour shift, surface pilling, seam puckering and print cracking after drying. This is the cheapest test that predicts a season of complaints."
              },
              {
                title: "Stretch it and watch it recover",
                body: "Pull the cloth across the direction the athlete moves and release it. Recovery, not initial stretch, decides whether a volleyball or esports garment keeps its shape by mid season."
              },
              {
                title: "Keep a sealed reference piece",
                body: "Once a base cloth and colourway are approved, keep a signed reference piece. Every later batch is then compared to a physical object instead of to a description, which is what makes a reorder actually repeatable."
              }
            ].map((step, index) => (
              <li key={step.title} className="flex gap-6">
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-lime-400/40 text-sm font-black text-lime-400">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-xl font-black text-white">{step.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-neutral-400">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-12 text-sm leading-7 text-neutral-500">Mass per area, composition and construction for a specific order are confirmed in the project specification rather than published here as a fixed figure, because the specification has to match the garment the order actually uses.</p>
        </div>
      </section>

      {/* Behaviour across a season */}
      <section className="bg-neutral-900 px-5 py-20 md:px-10 md:py-28 xl:px-20 border-t border-white/5">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">How fabric behaves across a season</h2>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-400">Buyers judge a fabric at delivery. Players judge it after repeated washing, which is where the difference between two similar-looking knits shows up.</p>
          <div className="mt-12 overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Fabric</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Pilling and surface wear</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Shape over a season</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-lime-400">Print over a season</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-400">
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Mesh</td>
                  <td className="px-6 py-5">Surface texture hides light pilling; snagging at the open structure is the real risk</td>
                  <td className="px-6 py-5">Holds shape through mechanical give; can relax at high-stress seams</td>
                  <td className="px-6 py-5">Large blocks stay solid; small text degrades first</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Interlock</td>
                  <td className="px-6 py-5">Smooth face shows abrasion sooner where kit rubs</td>
                  <td className="px-6 py-5">Most stable of the common knits</td>
                  <td className="px-6 py-5">Best definition retention for fine detail</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Bird eye</td>
                  <td className="px-6 py-5">Light structure can pill where it contacts straps and bags</td>
                  <td className="px-6 py-5">Light and quick drying; less resistant to distortion at panel joins</td>
                  <td className="px-6 py-5">Good for medium detail, weaker on gradients across a join</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Quick-dry polyester</td>
                  <td className="px-6 py-5">Depends on the yarn and the finish; judge from a washed swatch</td>
                  <td className="px-6 py-5">Retains shape well under repeated laundering</td>
                  <td className="px-6 py-5">Solid coverage, holds up in repeated washing</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Spandex blend</td>
                  <td className="px-6 py-5">Surface stays clean; elastic performance is what ages</td>
                  <td className="px-6 py-5">Recovery declines with heat exposure in drying</td>
                  <td className="px-6 py-5">Print stretches with the cloth; check the print at full stretch</td>
                </tr>
                <tr className="align-top">
                  <td className="px-6 py-5 font-bold text-white whitespace-nowrap">Moisture-wicking</td>
                  <td className="px-6 py-5">Finish-dependent; a wash test is the only reliable read</td>
                  <td className="px-6 py-5">Comparable to the base knit it is built on</td>
                  <td className="px-6 py-5">Comparable to the base knit it is built on</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Specification mistakes */}
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20 border-t border-white/5">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">Fabric specification mistakes buyers make</h2>
          <p className="mt-6 text-lg leading-relaxed text-neutral-400">Every one of these produces a garment that is not what the buyer thought they approved, and none of them is caught by reading a quotation more carefully.</p>
          <ul className="mt-12 grid gap-6 md:grid-cols-2">
            {[
              { title: "Naming a fabric without a basis", body: "A trade name on its own does not fix the cloth. The specification has to state construction and the measuring basis, or two suppliers can both meet it and still deliver different garments." },
              { title: "Using a dyed colour card for a printed colour", body: "A colour approved on dyed yarn is not the colour a print will produce on a polyester knit. Approve the colour on a print trial." },
              { title: "Ignoring how the cloth meets the printing method", body: "Sublimation needs a polyester base. A cloth chosen for hand feel alone can be the wrong base for the decoration the design depends on." },
              { title: "Deriving fabric from finished garment measurements", body: "Finished measurements follow the pattern and the cloth together. Reading backwards from a garment you like will not reproduce the cloth." },
              { title: "Leaving the acceptance criteria out", body: "If nobody wrote down what passes and what fails, every later disagreement is a matter of opinion. Put the criteria in the specification before the first bulk cut." },
              { title: "Not keeping a sealed reference between batches", body: "Without a signed reference piece, a reorder is a new interpretation of a description. This is the single most common reason a second order does not match the first." }
            ].map((item) => (
              <li key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-7">
                <h3 className="text-lg font-black text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-neutral-400">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-neutral-900 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-black uppercase tracking-tight text-lime-400">Fabric Selection FAQ</h2>
          <div className="mt-12 space-y-12">
            {faqs.map(faq => (
              <div key={faq.question} className="group">
                <h3 className="text-xl font-black text-white group-hover:text-lime-400 transition-colors">{faq.question}</h3>
                <p className="mt-4 text-lg leading-relaxed text-neutral-400">{faq.answer}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-24 rounded-3xl bg-lime-400 p-10 text-center text-black md:p-20">
            <h2 className="text-4xl font-black uppercase tracking-tight md:text-5xl">Select Your Performance Fabric</h2>
            <p className="mt-6 text-xl font-bold">Need help choosing? Our experts can recommend the right material based on your sport and climate.</p>
            <div className="mt-10 flex flex-col items-center justify-center space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0">
              <PrimaryButton className="bg-black text-white hover:bg-neutral-800">Get a Free Mockup</PrimaryButton>
              <Link href="/free-mockup/" className="flex h-[60px] items-center justify-center rounded-full border-2 border-black px-10 text-base font-black uppercase hover:bg-black hover:text-white transition-colors">Request Fabric Samples</Link>
            </div>
          </div>
        </div>
      </section>

            <section className="bg-neutral-950 px-5 pb-20 md:px-10 xl:px-20">
        <div className="mx-auto max-w-4xl border-t border-white/10 pt-10">
          <h2 className="text-sm font-black uppercase tracking-widest text-white/50">Next step</h2>
          <ul className="mt-5 grid gap-3 text-sm md:grid-cols-2">
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/printing-guide/">Printing Guide: Sublimation, Screen Print and Embroidery</a></li>
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/products/basketball-uniforms/">Custom Basketball Uniforms: How the Garment Is Built</a></li>
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/sample-order/">How Sampling Works Before Bulk Production</a></li>
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/oem-odm/">OEM vs ODM: Who Owns the Design and the Pattern</a></li>
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/guides/">All Teamwear Buying Guides</a></li>
            <li><a className="text-neutral-400 underline decoration-white/20 underline-offset-4 hover:text-lime-400" href="/quality-control-process/">Quality Control and Fabric Inspection</a></li>
          </ul>
        </div>
      </section>
<Footer />
    </main>
  );
}
