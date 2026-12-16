import Link from 'next/link'
import {Header, Footer, SectionHeading, PrimaryButton} from '@/components/ui'
import {getArticles} from '@/lib/sanity/content'
import {isArticleRouteReleased} from '@/lib/release/publication-policy'
import {createPageMetadata, PRESERVED_ROOT_TWITTER_METADATA} from '@/lib/seo/page-metadata'
import {CollectionPageSchema, BreadcrumbSchema} from '@/components/seo/GEOStructuredData'

export const metadata = createPageMetadata({
  title: 'Teamwear Ordering Checklists | POXIOL Blog',
  description: 'Articles on teamwear sourcing, fabric selection, printing methods, sampling and production planning for clubs, schools and sportswear brands.',
  canonical: "/blog/",
  metadata: {twitter: PRESERVED_ROOT_TWITTER_METADATA},
})

export default async function BlogPage() {
  const posts = (await getArticles('blog')).filter((post) => isArticleRouteReleased(post.articleType, post.slug))
  return (
    <main className="bg-[#0A0A0A] text-white selection:bg-[#B6FF00] selection:text-black">
      <CollectionPageSchema
        name="POXIOL Blog"
        description="Articles on teamwear sourcing, fabric selection, printing methods, sampling and production planning."
        url="https://www.poxiol.com/blog/"
        items={posts.map((post) => ({name: post.title, url: `https://www.poxiol.com/blog/${post.slug}/`}))}
      />
      <BreadcrumbSchema items={[{name: 'Home', url: 'https://www.poxiol.com/'}, {name: 'Blog', url: 'https://www.poxiol.com/blog/'}]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Blog',
        '@id': 'https://www.poxiol.com/blog/#blog',
        url: 'https://www.poxiol.com/blog/',
        name: 'POXIOL Blog',
        description: 'Articles on teamwear sourcing, fabric selection, printing methods, sampling and production planning.',
        isPartOf: {'@type': 'WebSite', '@id': 'https://www.poxiol.com/#website', url: 'https://www.poxiol.com/', name: 'POXIOL'},
        publisher: {'@type': 'Organization', '@id': 'https://www.poxiol.com/#organization', name: 'POXIOL', url: 'https://www.poxiol.com/'},
      })}} />
      <Header />
      <section className="bg-neutral-950 px-5 py-20 md:px-10 md:py-28 xl:px-20">
        <div className="mx-auto max-w-7xl">
          <SectionHeading level="h1" eyebrow="Blog" title="Teamwear Ordering Checklists" subtitle="Prepare a quote request, review a sample and check player names, numbers and sizes before production." dark center />
          {posts.length ? (
            <div className="mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}/`} className="group rounded-3xl border border-white/10 bg-white/5 p-8 transition hover:border-lime-400/30">
                  <div className="text-[10px] font-black uppercase tracking-widest text-lime-400">{post.eyebrow}</div>
                  <h2 className="mt-4 text-2xl font-black uppercase tracking-tight text-white transition group-hover:text-lime-400">{post.title}</h2>
                  <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-neutral-400">{post.intro}</p>
                  <div className="mt-8 flex items-center text-xs font-black uppercase tracking-widest text-white/40 group-hover:text-white">Read article <span className="ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true">-&gt;</span></div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mx-auto mt-16 max-w-2xl rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 text-center">
              <h2 className="text-2xl font-black uppercase tracking-tight text-white">Blog articles are being prepared</h2>
              <p className="mt-4 text-neutral-400">For current sourcing guidance, explore POXIOL buying guides and resource pages.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <PrimaryButton href="/guides/">View Guides</PrimaryButton>
                <PrimaryButton href="/resources/">View Resources</PrimaryButton>
              </div>
            </div>
          )}
          <nav aria-labelledby="sport-reference-heading" className="mt-16 border-t border-white/15 pt-8">
            <h2 id="sport-reference-heading" className="text-xl font-black uppercase tracking-tight">A quick guide to team terminology</h2>
            <p className="mt-2 text-neutral-400">Check the difference between position codes, player numbers and captain letters when preparing your roster.</p>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["/baseball-positions-and-numbers-explained/", "Baseball positions and numbers"],
                ["/basketball-positions-explained/", "Basketball positions"],
                ["/football-positions-explained/", "American football positions"],
                ["/what-the-a-and-c-mean-on-a-jersey/", "A and C on hockey jerseys"],
                ["/soccer-offside-rule-explained/", "Offside in soccer"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-11 items-center text-neutral-200 underline decoration-lime-400/50 underline-offset-4 hover:text-lime-400">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
      <Footer />
    </main>
  )
}
