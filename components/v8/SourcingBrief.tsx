import {contextualInquiryHref} from '@/lib/inquiry-context'

const briefs = {
  'soccer-teamwear-supplier-usa': {
    question:'Can I request a team quote before tryouts finish?',
    answer:'Send an estimated count for each squad, split youth and adult sizes, and list goalkeeper sets separately. Flag the counts that could change. Ask which lines can share a minimum and when the final roster is needed.',
    next:'Include the receiving ZIP code and the date the uniforms must be in hand. Flag any split shipments.',
    product:'Soccer Uniforms', sport:'Soccer', path:'/products/soccer-jerseys/', link:'Check the uniform specifications',
  },
  'soccer-teamwear-supplier-uk': {
    question:'How should a club count home and away kits?',
    answer:'List home shirts, change shirts and goalkeeper colours on separate lines for each squad. If the same shorts or socks serve both kits, count them once and specify the sizes separately. Ask for the minimum per colourway.',
    next:'Include the delivery postcode and first fixture date. Mark any shirt sponsor awaiting sign-off.',
    product:'Soccer Uniforms', sport:'Soccer', path:'/customization/logo-name-number/', link:'Check names and squad numbers',
  },
  'soccer-jersey-supplier-australia': {
    question:'How can I price a mid-season top-up?',
    answer:'Start with the approved sample reference, size chart revision and artwork version. List the extra shirts by size and identify changed numbers or sponsors. Ask whether the same fabric is available and which repeat minimum applies.',
    next:'Give the receiving suburb, state and postcode. Distinguish the required arrival date from the match date.',
    product:'Soccer Uniforms', sport:'Soccer', path:'/products/soccer-jerseys/', link:'Review reorder details',
  },
  'oem-baseball-apparel-manufacturer': {
    question:'Will the chest artwork line up across a button front?',
    answer:'Supply a full-width artwork file with the intended chest position. Mark the placket width on the pattern or reference sample. Ask for a closed-front proof on the smallest size so you can check spacing at each button.',
    next:'List pullovers and button fronts separately. Identify the measurements that must match the approved sample.',
    product:'Baseball Uniforms', sport:'Baseball & Softball', path:'/custom-baseball-softball-uniforms/', link:'Check baseball sizing and details',
  },
  'oem-volleyball-apparel-manufacturer': {
    question:'What should I verify on a libero sample?',
    answer:'Show the team and libero colours side by side with the same number layout. Check contrast on both sides and compare the smallest shirt with the applicable competition rules. Ask how an extra libero colour affects the order minimum.',
    next:'Separate the libero count from the squad total and mark any alternate colours or cuts.',
    product:'Volleyball Uniforms', sport:'Volleyball', path:'/custom-volleyball-uniforms-for-schools/', link:'Review volleyball kit planning',
  },
}
export function SourcingBrief({slug}:{slug:string}) {
  const item = Object.hasOwn(briefs,slug) ? briefs[slug as keyof typeof briefs] : undefined
  if (!item) return null
  const {question,answer,next,product,sport,path,link}=item
  return <section id="order-brief" aria-labelledby="order-brief-title" className="mt-10 grid scroll-mt-28 gap-6 rounded-3xl border border-white/15 bg-white/5 p-5 text-left sm:p-8 md:grid-cols-[1.6fr_1fr] md:gap-10">
    <div>
      <p className="text-xs font-black uppercase tracking-[.16em] text-[#B6FF00]">Before you request a quote</p>
      <h2 id="order-brief-title" className="mt-3 text-balance text-2xl font-black leading-tight tracking-tight text-white md:text-3xl">{question}</h2>
      <p className="mt-4 leading-7 text-neutral-300">{answer}</p>
      <a className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#B6FF00] underline underline-offset-4" href={path}>{link}</a>
    </div>
    <div className="flex flex-col items-start justify-center gap-4 border-t border-white/15 pt-5 md:border-l md:border-t-0 md:pl-7 md:pt-0">
      <p className="leading-7 text-neutral-200">{next}</p>
      <a className="inline-flex min-h-12 items-center rounded-full bg-[#B6FF00] px-5 py-3 text-sm font-black text-black" href={contextualInquiryHref('/get-quote/', {product,sport,source:'/'+slug+'/'})}>Start a quote request →</a>
    </div>
  </section>
}
