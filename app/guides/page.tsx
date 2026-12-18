import type { Metadata } from "next";
import Link from "next/link";
import { Header, Footer, SectionHeading } from "@/components/ui";
import RouteBreadcrumbs from "@/components/seo/RouteBreadcrumbs";
import { getArticles } from "@/lib/sanity/content";
import { getPermanentRedirectSources } from "@/lib/release/redirect-sources";

const TITLE = "Teamwear Buying Guides: Sizing, Fabric & MOQ | POXIOL";
const DESCRIPTION =
  "Guides on teamwear sizing, fabric weight, sublimation printing, sampling, MOQ and quality control, written for clubs, schools and sportswear brands.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.poxiol.com/guides/" },
};

export default async function GuidesPage() {
  // Articles that were retired or merged are permanent redirect sources; linking to
  // them from the hub would send visitors and crawlers through a 301 hop.
  const redirectSources = getPermanentRedirectSources();
  const guides = (await getArticles("guide")).filter(
    (guide) => !redirectSources.has(`/guides/${guide.slug}/`),
  );
  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black">
      <RouteBreadcrumbs trail={[{ name: "Guides", path: "/guides/" }]} />
      <Header />
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading eyebrow="Knowledge Base" title="Professional Buying Guides" subtitle="Explore our comprehensive teamwear manufacturing and buying guides to help you make informed decisions." dark center level="h1" />
          <div className="mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {/* Hand-built comparison guide: it is a route, not a CMS article, so it is
                declared here instead of arriving through getArticles(). */}
            <Link href="/guides/poxiol-vs-wooter-custom-teamwear/" className="group rounded-3xl border border-lime-400/30 bg-white/5 p-8 transition hover:border-lime-400/60">
              <div className="text-[10px] font-black uppercase tracking-widest text-lime-400">Supplier comparison</div>
              <h2 className="mt-4 text-2xl font-black uppercase tracking-tight text-white transition group-hover:text-lime-400">POXIOL vs Wooter: two custom teamwear routes</h2>
              <p className="mt-4 line-clamp-2 text-sm text-neutral-400 leading-relaxed">A self-serve model with published prices and one-piece minimums, compared with a specification-led OEM/ODM route, on the ten dimensions that decide what actually arrives.</p>
              <div className="mt-8 flex items-center text-xs font-black uppercase tracking-widest text-white/40 group-hover:text-white">Read Guide <span className="ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true">&rarr;</span></div>
            </Link>
            {guides.map((guide) => (
              <Link key={guide.slug} href={`/guides/${guide.slug}/`} className="group rounded-3xl border border-white/10 bg-white/5 p-8 transition hover:border-lime-400/30">
                <div className="text-[10px] font-black uppercase tracking-widest text-lime-400">{guide.eyebrow}</div>
                <h2 className="mt-4 text-2xl font-black uppercase tracking-tight text-white transition group-hover:text-lime-400">{guide.title}</h2>
                <p className="mt-4 line-clamp-2 text-sm text-neutral-400 leading-relaxed">{guide.intro}</p>
                <div className="mt-8 flex items-center text-xs font-black uppercase tracking-widest text-white/40 group-hover:text-white">Read Guide <span className="ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true">&rarr;</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
