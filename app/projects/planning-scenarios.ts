import {projectPlanningSeo} from '@/lib/project-planning-seo'

type Brief = {
  product: string
  overview: string
  split: string
  sample: string
  packing: string
  reorder: string
  quoteHref?: string
}

// These pages are planning guides. The CMS supplies route availability and order,
// but its historical narratives, images and figures are not public evidence.
const briefs: Record<string, Brief> = {
  'distributor-bulk-teamwear-program': {
    product: 'Multi-team orders',
    overview: 'Planning one order for several customers? Group items by team, style and size. Flag cartons that need separate labels.',
    split: 'Give each customer a code. Use a separate row for each team, garment, colour and size. Count sets separately from extra shirts or shorts. Mark which rows can share a carton and which need a separate destination.',
    sample: 'Can we compare a labelled garment and its packed sample against the same artwork revision? Ask to check the neck label, size mark, bag sticker and carton label together before approving the pack.',
    packing: 'Can the packing list show which customer code and size breakdown belong to each carton? Ask how the team will check the counts and what record you can review if a label or quantity differs.',
    reorder: 'Which fabric, colour, measurements and label files can carry over? Keep the sample reference and packing instructions with the order. Ask which changes would require a new sample or a revised quote.',
    quoteHref: '/get-quote/?product=Teamwear+Package&source=%2Fprojects%2Fdistributor-bulk-teamwear-program%2F#quote-form',
  },
  'usa-basketball-academy-uniform-program': {
    product: 'Reversible basketball uniforms',
    overview: 'Planning reversible sets for an academy? Separate youth and adult sizes and check both sides of every number design.',
    split: 'List each squad separately. Pair jersey and shorts sizes on one row per set and mark spare garments on their own rows. Give youth and adult sizes separate columns even when the size letters match.',
    sample: 'Is the number easy to read on both sides of the jersey? Compare the light and dark sides under the same lighting and check whether the reverse print shows through.',
    packing: 'Can you check the number on each side against the same roster row, then pair the correct shorts with the jersey? Ask for counts by squad before packing for the tournament.',
    reorder: 'Which size chart and number artwork should new players use? Keep the approved references and flag new numbers separately from replacements.',
  },
  'australia-soccer-club-kit-project': {
    product: 'Home and away kits',
    overview: 'Planning home and away kits? Match each player to the right sizes and identify sponsor artwork that changes between shirts.',
    split: 'List home, away and goalkeeper kits separately. Record shirt and shorts sizes, number and kit version on each line. Call out any extra shirts that do not need matching shorts.',
    sample: 'Does the crest or sponsor mark lose contrast on either colour? Compare both mockups with the colour references, then check placement on the smallest requested shirt size.',
    packing: 'Can the packing list distinguish the home and away versions of the same number? Check the two shirts against the roster before grouping kits by squad.',
    reorder: 'Will a sponsor or crest change mid-season? Save the approved files for each kit version and mark which artwork applies to replacement shirts.',
  },
  'school-athletics-multi-sport-program': {
    product: 'School uniforms across sports',
    overview: 'Planning basketball, volleyball and training wear for one school? Give each coach a separate roster to check.',
    split: 'Start with a separate list for each sport. Identify shared training items so a student playing two sports is counted only once for the same garment.',
    sample: 'Does the school crest fit each garment cut? Check the colour reference and crest position on each sample and compare measurements with the size chart for that sport.',
    packing: 'Can each coach verify a separate packing list? Compare the size and number totals for each team, then check shared training wear against its own list.',
    reorder: 'Who approves changes for a new term? Keep crest files and size charts by sport and mark any new colours or number layouts for review.',
  },
  'middle-east-sports-event-program': {
    product: 'Staff and participant apparel',
    overview: 'Planning event apparel for several collection points? Separate staff sizes, participant quantities and spare stock by venue.',
    split: 'Group garments by venue, role and size. Keep reserve stock separate and specify when each collection point needs its cartons, allowing time for distribution before the event.',
    sample: 'Can volunteers tell staff and participant shirts apart at a glance? Compare role labels, print positions and colours on the proposed samples.',
    packing: 'Can the carton label show the venue, role and size range? Match carton totals to the allocation for each collection point and flag any mixed cartons before dispatch.',
    reorder: 'If registrations change, which sizes need extra stock? Request a fresh timing check for additions and keep the original artwork revision on the request.',
  },
}

const generalBrief: Brief = {
  product: 'Custom teamwear',
  overview: 'Planning a teamwear order? Group garments by team and size before requesting a quote.',
  split: 'List each style, colour, size and quantity on its own line.',
  sample: 'Which artwork and measurement chart should the sample match?',
  packing: 'How will each carton be checked against the packing list?',
  reorder: 'Which specifications need to stay the same for a repeat order?',
}

export function planningScenario(slug: string) {
  const seo = projectPlanningSeo(slug)
  const brief = Object.hasOwn(briefs, slug) ? briefs[slug] : generalBrief
  return {slug, title: seo.title.replace(/ \| POXIOL$/, ''), seo, ...brief}
}
