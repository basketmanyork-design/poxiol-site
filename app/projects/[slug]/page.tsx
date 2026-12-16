import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { QualifiedExplanationNotice } from "@/components/evidence/QualifiedExplanationNotice";
import { Header, Footer, PrimaryButton } from "@/components/ui";
import StructuredData from "@/components/seo/StructuredData";
import { createPageMetadata } from "@/lib/seo/page-metadata";
import { getProject, getProjects } from "@/lib/sanity/content";
import { publicSectionDecision } from "@/lib/release/publication-policy";
import { planningScenario } from "../planning-scenarios";

type Props = { params: { slug: string } };

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const record = await getProject(params.slug);
  if (!record) return { title: "Project Not Found" };
  const { title, description } = planningScenario(record.slug).seo;
  return createPageMetadata({
    title,
    description,
    canonical: record.seo.canonicalUrl || `/projects/${record.slug}/`,
    metadata: {
      twitter: { card: "summary", title, description },
      robots: record.seo.noIndex ? { index: false, follow: false } : undefined,
    },
  });
}

export default async function ProjectPage({ params }: Props) {
  const record = await getProject(params.slug);
  if (!record) notFound();
  const project = planningScenario(record.slug);
  const baseUrl = "https://www.poxiol.com";
  const planningDecision = publicSectionDecision("project-planning");
  const steps = [
    ["Split the order", project.split],
    ["Check the sample", project.sample],
    ["Verify packing and counts", project.packing],
    ["Plan a reorder", project.reorder],
  ];

  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black">
      <StructuredData data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
          { "@type": "ListItem", position: 2, name: "Teamwear Planning Scenarios", item: `${baseUrl}/projects/` },
          { "@type": "ListItem", position: 3, name: project.title, item: `${baseUrl}/projects/${project.slug}/` },
        ],
      }} />
      <Header />
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <Link href="/projects/" className="inline-flex items-center text-xs font-black uppercase tracking-widest text-neutral-400 hover:text-[#B6FF00]">← All planning scenarios</Link>
          <div className="mx-auto mt-10 max-w-4xl">
            <p className="text-xs font-black uppercase tracking-widest text-[#B6FF00]">{project.product}</p>
            <h1 className="mt-5 break-words text-4xl font-black uppercase leading-tight tracking-tight md:text-6xl">{project.title}</h1>
            {planningDecision !== "WITHHELD" && (
              <>
                <p className="mt-6 max-w-3xl text-xl leading-8 text-neutral-200">{project.overview}</p>
                {planningDecision === "QUALIFIED_EXPLANATION" && (
                  <div className="mt-6 text-neutral-950"><QualifiedExplanationNotice /></div>
                )}
                <ol className="mt-12 grid gap-8 md:grid-cols-2 md:gap-12">
                  {steps.map(([heading, body], index) => (
                    <li key={heading} className="border-t border-white/20 pt-5">
                      <h2 className="text-xl font-black uppercase tracking-tight">
                        <span className="mr-3 text-[#B6FF00]" aria-hidden="true">0{index + 1}</span>{heading}
                      </h2>
                      <p className="mt-3 text-base leading-7 text-neutral-300">{body}</p>
                    </li>
                  ))}
                </ol>
                {project.quoteHref && (
                  <section className="mt-12 border-t border-white/20 pt-8">
                    <h2 className="text-2xl font-black uppercase tracking-tight">Request a distributor quote</h2>
                    <p className="mt-3 max-w-3xl leading-7 text-neutral-300">Start with quantities by style, delivery countries and your target date. Mention any separate cartons or label checks. Use customer codes and leave out names, roster files and live barcodes.</p>
                    <PrimaryButton className="mt-6" href={project.quoteHref}>Get a distributor quote</PrimaryButton>
                    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-4 text-sm text-neutral-200 underline decoration-lime-400 underline-offset-4">
                      <Link href="/private-label-teamwear/">Review private label options</Link>
                      <Link href="/quality-control-process/">Review inspection checkpoints</Link>
                      <Link href="/free-mockup/">Get a Free Mockup</Link>
                    </div>
                  </section>
                )}
              </>
            )}
            {(!project.quoteHref || planningDecision === "WITHHELD") && (
              <div className="mt-12"><PrimaryButton href="/free-mockup/">Get a Free Mockup</PrimaryButton></div>
            )}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
