import Link from 'next/link'
import InquiryLink from '@/components/InquiryLink'
import {ProjectQualificationForm} from '@/components/v8/ProjectQualificationForm'
import styles from './HomepageOptimization.module.css'
import {HeroBackgroundVideo} from './HeroBackgroundVideo'
import type {HomepageOptimizationCopy} from '@/lib/sanity/home-optimization'
import {getV8ProductionAssetsForPage} from '@/lib/real-production/registry'
import {getPublicProofAssets} from '@/lib/v8/media'
import {contextualInquiryHref} from '@/lib/inquiry-context'

const cards = [
  {name: 'Soccer Uniforms', action: 'View Options', slug: 'soccer', href: '/products/soccer-jerseys/', alt: 'POXIOL soccer jersey and shorts set design illustration'},
  {name: 'Basketball Uniforms', action: 'View Options', slug: 'basketball', href: '/products/basketball-uniforms/', alt: 'POXIOL basketball jersey and shorts set design illustration'},
  {name: 'Baseball Uniforms', action: 'View Options', slug: 'baseball', href: '/custom-baseball-softball-uniforms/', alt: 'POXIOL baseball jersey and trousers design illustration'},
  {name: 'Training Sets', action: 'View Options', slug: 'training', href: '/products/training-wear/', alt: 'POXIOL short-sleeve training top and shorts design illustration'},
  {name: 'Running & Track Uniforms', action: 'View Options', slug: 'running-track', href: '/products/running-track-uniforms/', alt: 'POXIOL running singlet and shorts design illustration'},
  {name: 'Warm-Up Wear', action: 'View Options', slug: 'warm-up', href: '/products/training-wear/?product=Warm-Up+Wear', alt: 'POXIOL zip-up warm-up jacket and trousers design illustration'},
] as const

const faqs = [
  ['Who can work with POXIOL?', 'We welcome teams, schools, clubs, sportswear brands, resellers and other business buyers looking for custom teamwear. Share your project so we can discuss the right starting point.'],
  ['Can I start without a finished design?', 'Yes. Tell us your sport, preferred colors and ideas. A logo or reference image is helpful, but you can start without a design file and request a free mockup.'],
  ['What is the minimum order quantity?', 'Minimum quantities depend on the product format and project requirements. Share your estimated quantity so our team can confirm the order structure for a quotation.'],
  ['Can I apply for a free sample?', 'Eligible teams, clubs, schools, brands and distributors can apply for one sample. Approval depends on project review. The applicant pays international shipping. We confirm the bulk minimum separately for your product.'],
  ['How are sizes and fit confirmed?', 'Share your players’ or customers’ size needs. Our team will review relevant size references with you and discuss sample confirmation where needed.'],
  ['How do you review logos, names and numbers?', 'Artwork, colors, names, numbers and placement requirements are reviewed before the applicable decoration method is confirmed for your project.'],
  ['Can you meet my required delivery date?', 'Enter the date you need the order in hand, quantity and delivery destination. We will review production and shipping feasibility separately before confirming a timeline.'],
  ['Can I reorder a previous design?', 'Send your earlier order or design reference, then our team can check the current specifications, materials, quantity and availability.'],
  ['What should I do if I have a concern about my order?', 'Contact our team with your order reference and clear photos of the issue so we can review it with you. Any next steps will follow the terms confirmed for your order.'],
] as const

const homeInquiry = (path: '/free-mockup/' | '/contact/' | '/sample-order/') => contextualInquiryHref(path, {source: '/'})
function planHref(mode: 'teamwear' | 'reorder' | 'soccer' | 'label') {
  const quote = new URL(contextualInquiryHref('/get-quote/', {source: '/'}), 'https://www.poxiol.com')
  quote.searchParams.set('planner', mode)
  return quote.pathname + quote.search + '#kit-planner'
}

function BasketballDetails() {
  const approved = getPublicProofAssets(getV8ProductionAssetsForPage('home'))
  const photos = (['fabric', 'collar'] as const).flatMap(stage =>
    approved.filter(asset => asset.stage === stage && asset.url?.includes('/POXIOL-RP-001/')).slice(0, 1))
  if (photos.length !== 2) return null
  return <div className={styles.sampleProof}>
    <p className={styles.eyebrow}>Basketball sample photos</p>
    <div className={styles.photos}>{photos.map(photo =>
      <figure key={photo.id}>
        <img src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
        <figcaption>{photo.stage === 'fabric' ? 'Fabric texture' : 'Collar construction'}</figcaption>
      </figure>)}</div>
    <Link className={styles.textLink} href="/products/basketball-uniforms/#buyer-evidence">View basketball sample photos →</Link>
  </div>
}

const step = (number: string, title: string, body: string) => <li><span>{number}</span><strong>{title}</strong><p>{body}</p></li>

export function HomepageOptimization({publicEmail, whatsappHref, privacyPolicyApproved,copy={}}: {publicEmail: string; whatsappHref: string; privacyPolicyApproved: boolean;copy?:HomepageOptimizationCopy}) {
  // Keep edited CMS values, replacing only the previous default campaign copy.
  const previousLead = 'Custom uniforms for your team or brand. Share your sport, quantity and required delivery date. We’ll help you review product options, develop your design and check your order timeline.'
  const lead = copy.heroDescription && copy.heroDescription !== previousLead
    ? copy.heroDescription : 'Choose your sport, plan quantities by item and review a sample before your bulk order.'
  return <>
    <section className={`${styles.section} ${styles.hero}`} data-mobile-inquiry-hero aria-labelledby="home-hero-title">
      <HeroBackgroundVideo />
      <div className={styles.heroShade} aria-hidden="true" />
      <div className={`${styles.container} ${styles.heroContent}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{copy.heroEyebrow || 'Custom Teamwear Manufacturer'}</p>
          <h1 id="home-hero-title">{copy.heroHeading || 'Custom Teamwear for Teams, Clubs & Brands'}</h1>
          <p className={styles.lead}>{lead}</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href={contextualInquiryHref('/get-quote/', {source: '/'})} data-analytics-location="hero">Request a Quote</Link>
            <a className={styles.secondary} href={planHref('teamwear')} rel="nofollow">Plan My Kit</a>
          </div>
          <div className={styles.heroTools}>
            <Link href={homeInquiry('/contact/')}>Ask a Question</Link>
            <span data-home-privacy />
            <InquiryLink href={whatsappHref} target="_blank" rel="noopener noreferrer" data-analytics-location="hero" className="hidden min-h-11 items-center font-bold text-green-300 underline underline-offset-4 md:inline-flex">WhatsApp</InquiryLink>
          </div>
        </div>
      </div>
    </section>

    <section id="who-we-help" className={styles.buyers} aria-labelledby="buyers-title">
      <h2 className="sr-only" id="buyers-title">{copy.buyersHeading || 'Team Orders or Brand Collections — Start Here'}</h2>
      <div className={styles.container}>
        <div className={styles.buyerPath}>
          <Link href="/?buyerRole=Team%20%2F%20School%20%2F%20Club#contact">
            <strong>For Teams, Schools &amp; Clubs</strong>
            <span className="sr-only">Discuss Your Team Order</span>
          </Link>
          <a className={styles.plannerLink} href={planHref('soccer')} rel="nofollow">Plan soccer kits by player</a>
        </div>
        <div className={styles.buyerPath}>
          <Link href="/?buyerRole=Brand%20%2F%20Reseller#contact">
            <strong>For Brands &amp; Resellers</strong>
            <span className="sr-only">Discuss Your Business Project</span>
          </Link>
          <a className={styles.plannerLink} href={planHref('label')} rel="nofollow">Plan labels &amp; packaging</a>
        </div>
      </div>
    </section>

    <section id="product-discovery" className={`${styles.section} ${styles.light} ${styles.products}`} aria-labelledby="sports-title">
      <div className={styles.container}>
        <p className={styles.eyebrow}>Explore by Sport &amp; Teamwear Type</p><h2 id="sports-title">{copy.sportsHeading || 'Find Your Sport. Build Your Teamwear.'}</h2>
        <div className={styles.productGrid}>
          {cards.map(card => <article className={styles.productCard} key={card.slug}>
            <Link href={card.href} aria-label={`${card.action} for ${card.name}`}>
              <picture><source media="(max-width: 640px)" srcSet={`/website-optimization/${card.slug}-480.webp`} /><img src={`/website-optimization/${card.slug}-800.webp`} width="800" height="999" loading="lazy" alt={card.alt} /></picture>
              <div className={styles.cardCopy}><h3>{card.name}</h3><span>{card.action} →</span></div>
            </Link>
          </article>)}
        </div>
        <p className={styles.disclosure}>Product design illustrations — specifications are confirmed for each project.</p>
        <div className={styles.productLinks}>
          <Link className={styles.textLink} href="/products/">View All Teamwear →</Link>
          <Link className={styles.textLink} href={homeInquiry('/free-mockup/')}>Get a Free Mockup</Link>
          <Link className={styles.textLink} href="/private-label-teamwear/">Explore Private Label →</Link>
          <a className={styles.textLink} href={planHref('reorder')} rel="nofollow">Plan a Reorder →</a>
        </div>
      </div>
    </section>

    <section id="sample" className={`${styles.section} ${styles.muted}`} aria-labelledby="sample-title">
      <div className={`${styles.container} ${styles.sampleBand}`}>
        <div>
          <p className={styles.eyebrow}>Sample review</p>
          <h2 id="sample-title">{copy.sampleHeading || 'Evaluate a Sample Before You Commit'}</h2>
          <p className={styles.lead}>Check fabric, fit and print before a team order. For standard sampling, confirm the garment, fees and shipping first.</p>
          <Link className={styles.textLink} href="/quality-control-process/#sample-verdict">Review the sample checklist →</Link>
          <ul className={styles.sampleSteps}>
            <li><strong>One sample</strong> at no product charge is subject to eligibility review.</li>
            <li><strong>The applicant pays international shipping.</strong></li>
            <li><strong>Bulk minimums</strong> depend on your product and customization.</li>
          </ul>
          <Link className={styles.secondary} href={homeInquiry('/sample-order/')}>Apply for a Free Sample</Link>
        </div>
        <BasketballDetails />
      </div>
    </section>

    <section id="customization-details" className={`${styles.section} ${styles.light}`} aria-labelledby="details-title">
      <div className={styles.container}><p className={styles.eyebrow}>Customization</p><h2 id="details-title">{copy.detailsHeading || 'See the Details Behind Your Teamwear'}</h2><p className={styles.lead}>Review fabric, construction and branding options with our team before confirming your order.</p>
        <div className={styles.fourGrid}>
          <article><h3>Fabric &amp; Feel</h3><p>Compare original fabric references for the product and intended sport. Final material follows availability and sample review.</p></article>
          <article><h3>Fit &amp; Construction</h3><p>Review size needs and relevant measurements before confirming a team order.</p></article>
          <article><h3>Names, Numbers &amp; Graphics</h3><p>Review artwork, color references and placements before confirming the applicable decoration method.</p></article>
          <article><h3>Labels &amp; Branding</h3><p>Discuss available labels, hangtags and packaging for your product and project.</p></article>
        </div>
        <div className={styles.actions}><Link className={styles.textLink} href="/customization/">Explore Customization Options →</Link><Link className={styles.textLink} href="/customization/fabric-options/">View Fabric References →</Link></div>
      </div>
    </section>

    <section id="free-mockup" className={`${styles.section} ${styles.dark}`} aria-labelledby="mockup-title">
      <div className={styles.container}><p className={styles.eyebrow}>Design support</p><h2 id="mockup-title">{copy.mockupHeading || 'See Your Idea as a Free Mockup'}</h2><p className={styles.lead}>Share your preferred sport, colors or a reference image. Our team will review your brief and help turn it into a teamwear design direction. {copy.heroMicrocopy || 'Start with your requirements. No finished design needed.'}</p>
        <ol className={styles.stepGrid}>{step('01','Share Your Idea','Tell us your sport, colors and quantity.')}{step('02','Review Your Mockup','We discuss the design direction with you.')}{step('03','Refine the Details','Review the product and delivery needs together.')}</ol>
        <Link className={styles.secondary} href={homeInquiry('/free-mockup/')}>Get a Free Mockup</Link>
      </div>
    </section>

    <section id="production-delivery" className={`${styles.section} ${styles.light}`} aria-labelledby="production-title"><div className={styles.container}>
      <p className={styles.eyebrow}>Production and delivery</p><h2 id="production-title">{copy.productionHeading || 'From Approved Details to Ready-to-Ship Teamwear'}</h2><p className={styles.lead}>Explore the production, inspection and packing stages behind a custom teamwear order.</p>
      <div className={styles.threeGrid}><article><h3>Production</h3><p>Construction starts from the product and details confirmed for the order.</p></article><article><h3>Quality Checks</h3><p>Review the applicable inspection steps before dispatch.</p></article><article><h3>Packing &amp; Dispatch</h3><p>Confirm packing requirements and shipping feasibility for the destination.</p></article></div>
      <Link className={styles.textLink} href="/factory/">See Our Production &amp; Quality Process →</Link>
    </div></section>

    <section id="faq" className={`${styles.section} ${styles.muted}`} aria-labelledby="faq-title"><div className={styles.container}>
      <p className={styles.eyebrow}>Buyer questions</p><h2 id="faq-title">{copy.faqHeading || 'Questions Before You Start?'}</h2><div className={styles.faqList}>{(copy.faqs || faqs.map(([question,answer])=>({question,answer}))).map(({question, answer}) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      <div className={styles.quoteGuide}>
        <h3>What should I prepare for a teamwear quote?</h3>
        <p>List your items and quantities, delivery country, postal code if applicable and the date you need the order in hand. If your kit list is still open, <a className="font-bold underline" href={planHref('teamwear')} rel="nofollow">plan quantities by sport</a> first.</p>
        <Link className={styles.textLink} href="/#contact">Tell Us About Your Project</Link>
      </div>
    </div></section>

    <section id="contact" className={`${styles.section} ${styles.dark}`} aria-labelledby="contact-title"><div className={`${styles.container} ${styles.formContainer}`}>
      <p className={styles.eyebrow}>Project inquiry</p><h2 id="contact-title">{copy.contactHeading || 'Tell Us About Your Project'}</h2><p className={styles.lead}>{copy.heroWelcome || 'Teams, schools, clubs, brands and resellers welcome.'}</p>
      <ProjectQualificationForm intent="project" formId="homepage_project_inquiry" formType="Homepage Project Inquiry" showTitle={false} publicEmail={publicEmail} whatsappHref={whatsappHref} privacyPolicyApproved={privacyPolicyApproved} />
    </div></section>
  </>
}
