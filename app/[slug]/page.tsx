import { BuyerEvidence } from "@/components/v8/BuyerEvidence";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header, Footer, SectionHeading, PrimaryButton } from "@/components/ui";
import { pseoPages, getPSEOPageBySlug, getPseoCoreSportLink } from "@/lib/pseo";
import { createPageMetadata } from "@/lib/seo/page-metadata";
import { GEO_V1 } from "@/lib/geo-v1";
import StructuredData from "@/components/seo/StructuredData";
import { SourcingBrief } from "@/components/v8/SourcingBrief";
import { contextualInquiryHref } from "@/lib/inquiry-context";
import Link from "next/link";
import RouteBreadcrumbs from "@/components/seo/RouteBreadcrumbs";

import { KitCostExample } from "@/components/v8/KitCostExample";

type Props = {
  params: Promise<{ slug: string }>;
};

const relatedBriefs: Partial<Record<string, { href: string; label: string }[]>> = {
  "custom-baseball-jerseys-for-clubs": [
    { href: "/oem-baseball-apparel-manufacturer/", label: "Develop a branded baseball range" },
  ],
  "oem-baseball-apparel-manufacturer": [
    { href: "/custom-baseball-jerseys-for-clubs/", label: "Plan a single club’s baseball jerseys" },
  ],
  "custom-volleyball-uniforms-for-schools": [
    { href: "/custom-basketball-uniforms-for-schools/", label: "Add a school basketball team" },
    { href: "/oem-volleyball-apparel-manufacturer/", label: "Source volleyball apparel for a brand" },
  ],
  "soccer-teamwear-supplier-usa": [
    { href: "/custom-teamwear-new-york/", label: "Plan a New York teamwear order" },
  ],
  "soccer-teamwear-supplier-uk": [
    { href: "/custom-soccer-kits-london/", label: "Review kit planning for London clubs" },
  ],
  "soccer-jersey-supplier-australia": [
    { href: "/projects/australia-soccer-club-kit-project/", label: "See an example home and away kit plan" },
  ],
  "oem-vs-odm-sportswear": [
    { href: "/how-to-choose-a-teamwear-manufacturer/", label: "Compare suppliers for your project" },
  ],
};

export async function generateStaticParams() {
  return pseoPages.map((page) => ({
    slug: page.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getPSEOPageBySlug(slug);

  if (!page) return { title: "Page Not Found" };

  return createPageMetadata({
    title: page.title,
    description: page.metaDescription ?? page.intro,
    canonical: `/${page.slug}/`,
    metadata: {
      twitter: {
        card: "summary",
        title: "Custom Teamwear & Sports Uniforms Manufacturer | POXIOL",
        description:
          "Custom basketball, soccer and baseball uniforms for clubs, schools, youth programs, sports brands and distributors.",
      },
    },
  });
}

export default async function PSEOPage({ params }: Props) {
  const { slug } = await params;
  const page = getPSEOPageBySlug(slug);

  if (!page) notFound();
  const coreSportLink = getPseoCoreSportLink(page.slug);

  const guide = page.buyerGuide;
  const briefs = relatedBriefs[page.slug];
  const guideHref = guide && contextualInquiryHref(guide.product ? "/get-quote/" : "/contact/", {
    source: `/${page.slug}/`, product: guide.product,
  });

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": page.faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer,
      },
    })),
  };

  const articleSchema = page.publisher ? {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": page.title,
    "description": page.intro,
    "author": {"@id": GEO_V1.operator.id},
    "publisher": {"@id": GEO_V1.operator.id},
  } : null;

  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black">
      <StructuredData data={articleSchema ? [faqSchema, articleSchema] : faqSchema} />
      <RouteBreadcrumbs trail={[{name: page.h1, path: `/${page.slug}/`}]} />
      <Header />

      <section className={guide ? "bg-neutral-950 px-5 pb-28 pt-12 md:px-10 md:pt-16" : "bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20"}>
        <div className="mx-auto max-w-4xl">
          {guide ? (
            <>
              <div className="border-t-2 border-[#B6FF00] pt-5">
                <p className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
                  {guide.product ? "Teamwear sourcing" : "The uniform guide"}
                  {page.publisher ? <span className="text-neutral-400">Published by POXIOL</span> : null}
                </p>
                <h1 className="mt-6 max-w-3xl text-balance text-4xl font-black uppercase leading-[1.02] tracking-tight [overflow-wrap:anywhere] md:text-6xl">{page.h1}</h1>
                <p className="mt-5 max-w-3xl text-lg leading-relaxed text-neutral-200 md:text-xl">{page.intro}</p>
                <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2">
                  {guide.product ? <PrimaryButton href={guideHref}>{guide.action}</PrimaryButton> : null}
                  <Link className="inline-flex min-h-11 items-center gap-2 font-bold text-[#B6FF00] underline underline-offset-4" href={guide.links[0].href}>
                    {guide.links[0].label}<span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
              <section data-buyer-guide aria-labelledby="guide-title" className="mt-10 md:mt-14">
                <h2 id="guide-title" className="text-balance text-2xl font-black tracking-tight md:text-3xl">{guide.heading}</h2>
                <ul className="mt-5 divide-y divide-white/15 border-y border-white/15">
                  {guide.steps.map(({label, detail}) => (
                    <li key={label} className="grid gap-2 py-5 md:grid-cols-[15rem_1fr] md:gap-7">
                      <h3 className="text-lg font-bold text-[#B6FF00]">{label}</h3>
                      <p className="leading-7 text-neutral-300">{detail}</p>
                    </li>
                  ))}
                </ul>
                {guide.reference ? <a className="mt-2 inline-flex min-h-11 items-center text-sm text-neutral-300 underline underline-offset-4" href={guide.reference.href}>{guide.reference.label}</a> : null}
                <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-200">{page.content}</p>
                {guide.orderExample && (
                  <section id="order-example" aria-labelledby="order-example-heading" className="mt-7 scroll-mt-28 border-l-2 border-[#B6FF00] bg-white/5 px-5 py-5 sm:px-7 sm:py-6">
                    <p className="text-xs font-bold uppercase tracking-widest text-[#B6FF00]">Order example</p>
                    <h3 className="mt-2 text-balance text-xl font-bold leading-snug sm:text-2xl" id="order-example-heading">{guide.orderExample.heading}</h3>
                    <dl className="mt-3 divide-y divide-white/10">
                      {guide.orderExample.rows.map(({label, value}) => (
                        <div key={label} className="grid gap-1 py-3 last:pb-0 sm:grid-cols-[12rem_1fr] sm:gap-5">
                          <dt className="font-semibold text-neutral-100">{label}</dt>
                          <dd className="leading-6 text-neutral-300">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}
                {guide.followUp && <div className="mt-7 max-w-2xl">
                  <h3 className="text-xl font-bold">{guide.followUp.question}</h3>
                  <p className="mt-2 leading-7 text-neutral-300">{guide.followUp.detail}</p>
                </div>}
                <div className="mt-3 flex flex-wrap gap-x-7">
                  {guide.links.slice(1).map(({label, href}) => (
                    <Link key={href} href={href} className="inline-flex min-h-11 items-center font-bold text-[#B6FF00] underline underline-offset-4">{label}</Link>
                  ))}
                </div>
              </section>
              {page.slug === "oem-soccer-apparel-manufacturer" && <BuyerEvidence mode="oem" />}
            </>
          ) : (
            <SectionHeading level="h1"
              eyebrow="Specialized Teamwear Solutions"
              title={page.h1}
              subtitle={page.intro}
              dark
              center
            />
          )}

          <SourcingBrief slug={page.slug} />
          {(page.slug === "soccer-teamwear-supplier-usa" || page.slug === "soccer-jersey-buying-guide") && <KitCostExample />}
          <div className={guide || page.decisionSections ? "mt-10 space-y-10" : "mt-20 space-y-12"}>
            {!guide ? (
              <div className="prose prose-invert prose-lime max-w-none text-lg leading-relaxed text-neutral-400">
                <p>{page.content}</p>
                {briefs && (
                  <div className="mt-4 flex flex-wrap gap-x-7 text-base">
                    {briefs.map(({ href, label }) => (
                      <Link key={href} href={href} className="inline-flex min-h-11 items-center text-neutral-200 underline decoration-lime-400/50 underline-offset-4 hover:text-lime-400">
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {page.decisionSections?.length ? (
              <div className="grid gap-6 md:grid-cols-3">
                {page.decisionSections.map((section) => (
                  <section key={section.heading} className="rounded-3xl border border-white/10 bg-white/5 p-7">
                    <h2 className="text-xl font-black text-white">{section.heading}</h2>
                    <p className="mt-4 leading-7 text-neutral-400">{section.body}</p>
                  </section>
                ))}
              </div>
            ) : null}

            {page.publisher && !guide ? (
              <div className="rounded-2xl border border-lime-400/20 bg-lime-400/5 px-6 py-4">
                <p className="text-sm font-black uppercase tracking-widest text-lime-400">Published by POXIOL</p>
              </div>
            ) : null}

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-10">

              <h2 className="text-2xl font-black uppercase tracking-tight text-lime-400">Frequently Asked Questions</h2>
              <div className="mt-10 space-y-8">
                {page.faqs.map((faq) => (
                  <div key={faq.question}>
                    <h3 className="text-xl font-bold text-white">{faq.question}</h3>
                    <p className="mt-4 text-neutral-400">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>

            {coreSportLink && !guide ? (
              <div className="rounded-3xl border border-lime-400/30 bg-lime-400/5 p-8">
                <p className="text-xs font-black uppercase tracking-widest text-lime-400">Uniform options</p>
                <h2 className="mt-3 text-2xl font-black text-white">
                  {coreSportLink.href === "/products/soccer-jerseys/"
                    ? "Compare shirts, shorts and full kits"
                    : coreSportLink.href === "/products/basketball-uniforms/"
                      ? "Compare single-sided and reversible uniforms"
                      : "Review jerseys, pants and team lettering"}
                </h2>
                <Link href={coreSportLink.href} className="mt-5 inline-flex min-h-11 items-center font-black text-lime-400 underline underline-offset-4">
                  {coreSportLink.label}
                </Link>
              </div>
            ) : null}

            <div className="flex flex-col items-center justify-center space-y-6 pt-10">
              <h2 className="text-center text-3xl font-black uppercase tracking-tight text-white">{guide?.prompt ?? page.finalCtaHeading ?? "Ready to Start Your Project?"}</h2>
              <div className="flex flex-col space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0">
                <PrimaryButton href={guideHref ?? page.primaryCta?.href ?? "/contact/#contact-form"}>{guide?.action ?? page.primaryCta?.label ?? (page.publisher ? "Contact POXIOL" : "Contact Our Experts")}</PrimaryButton>
                <Link 
                  href={guide ? contextualInquiryHref("/free-mockup/", { source: `/${page.slug}/`, product: guide.product }) : "/free-mockup/"}
                  className="flex h-[60px] items-center justify-center rounded-full border border-white/20 bg-white/5 px-10 text-base font-black uppercase transition hover:bg-white/10"
                >
                  Request Free Mockup
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
