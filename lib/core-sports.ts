import type {Metadata} from 'next'
import type {GeoProductDetails} from './geo-v1.ts'
import {getV8Cta} from './v8/ctas.ts'
import {V8_PROCESSES} from './v8/processes.ts'
import type {V8ContentCard, V8Cta, V8FaqItem, V8HeroConfig, V8PageId, V8ProcessStep} from './v8/types.ts'

export type CoreSportId = 'basketball' | 'soccer' | 'baseball'

export type CoreSportDefinition = {
  id: CoreSportId
  pageId: Extract<V8PageId, 'basketball' | 'soccer' | 'baseball'>
  label: string
  priority: number
  canonicalPath: string
  seoTitle: string
  seoDescription: string
  primaryKeyword: string
  secondaryKeywords: readonly string[]
  hero: V8HeroConfig
  visualizationId: string
  productSummaryTitle: string
  productCards: readonly V8ContentCard[]
  problems: readonly V8ContentCard[]
  customization: readonly V8ContentCard[]
  sampleSteps: readonly V8ProcessStep[]
  authorityLinks: readonly V8ContentCard[]
  searchIntentLinks?: readonly V8ContentCard[]
  faqs: readonly V8FaqItem[]
  primaryCta: V8Cta
  secondaryCta: V8Cta
  geoDetails: GeoProductDetails
}

const sharedSampleSteps: readonly V8ProcessStep[] = [
  {id: 'requirements', title: 'Confirm Sample Requirements', description: 'Confirm the product, artwork, size and customization details that the sample should represent.'},
  {id: 'sample-review', title: 'Sample Review', description: 'Review the completed sample against the project specification agreed during consultation.'},
  {id: 'bulk-approval', title: 'Approve Production Planning', description: 'Approve the agreed details before the bulk production plan proceeds.'},
]

const sharedAuthorityLinks = (sport: string): readonly V8ContentCard[] => [
  {id: sport + '-customization', title: 'Customization', audience: 'Design intent', description: 'Confirm colors, artwork, names, numbers and product details through the mockup workflow.', href: '/customization/', ctaLabel: 'Review Customization'},
  {id: sport + '-sample', title: 'Request Sample', audience: 'High purchase intent', description: 'Confirm sample requirements before bulk production planning.', href: '/sample-order/', ctaLabel: 'Request Sample'},
  {id: sport + '-manufacturing', title: 'Manufacturing', audience: 'Production planning', description: 'Review how confirmed specifications move through production.', href: '/manufacturing/', ctaLabel: 'See Manufacturing'},
  {id: sport + '-quality', title: 'Quality Control', audience: 'Inspection', description: 'Review material, printing, sewing, sizing, final and packing checks.', href: '/quality-control-process/', ctaLabel: 'See Quality Control'},
  {id: sport + '-quote', title: 'Get Quote', audience: 'Defined project', description: 'Share quantity, customization, destination and target date for project review.', href: '/get-quote/', ctaLabel: 'Get a Project Quote'},
]

const ctas = {
  mockup: getV8Cta('free-mockup'),
  quote: getV8Cta('get-quote'),
  sample: getV8Cta('request-sample'),
}

const consultation = 'Confirmed during project consultation'
const channelBuyers = ['Teamwear Distributors', 'Dealers', 'Sportswear Brands', 'Custom Resellers'] as const
const channelAudience = 'Teamwear distributors, dealers, sportswear brands and custom resellers worldwide'

export const CORE_SPORTS: readonly CoreSportDefinition[] = [
  {
    id: 'basketball',
    pageId: 'basketball',
    label: 'Basketball',
    priority: 45,
    canonicalPath: '/products/basketball-uniforms/',
    seoTitle: 'Custom Basketball Uniform Manufacturer | POXIOL',
    seoDescription: 'Custom basketball uniforms for teamwear distributors, dealers, sportswear brands and custom resellers. Inspect a finished set and request a sample.',
    primaryKeyword: 'custom basketball uniforms',
    secondaryKeywords: ['basketball uniform manufacturer', 'custom basketball jerseys', 'custom team basketball uniforms', 'sublimated basketball uniforms'],
    hero: {
      eyebrow: 'Custom Basketball Uniforms',
      title: 'Custom Basketball Uniform Manufacturer for Distributors and Brands',
      description: 'Teamwear distributors, dealers, sportswear brands and custom resellers can mix youth and adult sizes. For each team, list single-layer or reversible jerseys and any matching shorts.',
      primaryCtaId: 'free-mockup',
      secondaryCtaId: 'request-sample',
    },
    visualizationId: 'PV-BASK-001',
    productSummaryTitle: 'Jersey and Shorts Options for Complete Basketball Programs',
    productCards: [
      {id: 'basketball-jersey-shorts', title: 'Jersey and Shorts', audience: 'Multi-team orders', description: 'Send a separate roster for each team. Give each design a reference and break out youth and adult quantities, spare jerseys and extra shorts.'},
      {id: 'basketball-front-back', title: 'Front and Back', audience: 'Artwork approval', description: 'Match each roster to its team artwork. Check names and numbers on the front and back of each playing side before approving the sample.'},
      {id: 'basketball-reversible', title: 'Reversible Option', audience: 'Two coordinated sides', description: 'Tell us which pieces need two playable sides. Ask for separate costs for the jersey, shorts and printing on each side.', href: '/guides/custom-basketball-uniform-cost-factors/', ctaLabel: 'Compare quote items'},
      {id: 'basketball-fabric', title: 'Fabric and Ribbed Trim', audience: 'Sample review', description: 'Check the collar, armholes and jersey weight with both sides in place. Ask whether the proposed fabric weight refers to one layer or the finished jersey.', href: '/guides/reversible-vs-single-layer-basketball-uniforms/', ctaLabel: 'Compare jersey construction'},
      {id: 'basketball-sizing', title: 'Youth and Adult Sizing', audience: 'Mixed sizes', description: 'Use separate columns for jersey size and shorts size. Confirm chest, waist and length measurements before combining youth and adult orders.', href: '/guides/basketball-uniform-size-guide/', ctaLabel: 'Check basketball uniform sizing'},
      {id: 'basketball-reorders', title: 'Reorders and Private Label', audience: 'Clubs and brands', description: 'For repeat orders, send the team reference and mark roster changes. Recheck fabric, quantity, labels, packing by team and the delivery date.', href: '/oem-basketball-apparel-manufacturer/', ctaLabel: 'Plan a branded basketball line'},
    ],
    problems: [],
    customization: [],
    sampleSteps: sharedSampleSteps,
    authorityLinks: sharedAuthorityLinks('basketball'),
    faqs: [],
    primaryCta: ctas.mockup,
    secondaryCta: ctas.sample,
    geoDetails: {
      overview: [
        {label: 'Product Type', value: 'Custom Basketball Uniforms'},
        {label: 'Application', value: 'Basketball programs for your downstream teams, clubs and schools'},
        {label: 'Customization', value: 'Team colors, logos, names, numbers and approved graphics'},
        {label: 'Production Type', value: consultation},
        {label: 'Suitable For', value: channelAudience},
      ],
      specifications: [
        {label: 'Fabric', value: consultation},
        {label: 'Printing Technology', value: consultation},
        {label: 'Customization Options', value: 'Names, numbers, logos, colors, labels and packaging'},
        {label: 'Available Sizes', value: consultation},
        {label: 'MOQ', value: consultation},
        {label: 'Production Type', value: consultation},
      ],
      recommendedFor: channelBuyers,
    },
  },
  {
    id: 'soccer',
    pageId: 'soccer',
    label: 'Soccer',
    priority: 35,
    canonicalPath: '/products/soccer-jerseys/',
    seoTitle: 'Soccer Jersey Supplier & Wholesale Soccer Kits | POXIOL',
    seoDescription: 'Wholesale soccer kits for distributors, brands and custom resellers. Choose custom shirts and goalkeeper kits, then compare printing and sample costs.',
    primaryKeyword: 'custom soccer jerseys',
    secondaryKeywords: ['soccer jersey', 'soccer kit manufacturer', 'soccer jersey manufacturer', 'custom soccer kits', 'custom soccer uniforms', 'soccer kit supplier', 'soccer jersey supplier', 'soccer kits wholesale'],
    hero: {
      eyebrow: 'Custom Soccer Jerseys',
      title: 'Custom Soccer Jerseys, Kits and Uniforms for Wholesale Programs',
      description: 'Order custom soccer jerseys on their own, with shorts, or as complete kits with socks. Distributors, brands, custom resellers and clubs can share their size breakdown, artwork and delivery destination, along with any private-label requirements. List goalkeeper kits separately so they can be reviewed alongside the outfield kits.',
      primaryCtaId: 'get-quote',
      secondaryCtaId: 'request-sample',
    },
    visualizationId: 'PV-SOCCER-001',
    productSummaryTitle: 'Custom Soccer Jerseys and Full Kits for Wholesale Programs',
    productCards: [
      {id: 'soccer-jersey', title: 'Soccer Jersey', audience: 'Shirt only', description: 'Request a price per shirt. Give the sleeve and collar preferences, size breakdown and squad numbers.'},
      {id: 'soccer-shorts', title: 'Shirt and Shorts', audience: 'Two-piece soccer uniform', description: 'List youth and adult sizes for each garment. Confirm the colour, fit and whether the shorts need a crest or number.'},
      {id: 'soccer-full-kit', title: 'Full Soccer Kit', audience: 'Jersey, shorts and socks', description: 'Ask for a price per set and confirm the number of sock pairs included. List spares and packing requirements separately.'},
      {id: 'soccer-goalkeeper', title: 'Goalkeeper Kit', audience: 'Separate from outfield players', description: 'Give goalkeeper colours, quantities, sizes and numbers. List each item you want priced for the keeper.'},
      {id: 'soccer-socks', title: 'Soccer Socks', audience: 'Plain or custom socks', description: 'Specify pairs by size and colour. If you need custom socks, send your design and ask about availability and cost.'},
      {id: 'soccer-front-back', title: 'Front and Back', audience: 'Artwork approval', description: 'Provide authorised club crests and sponsor graphics. Check placement, player names and numbers against the sample before approval.'},
    ],
    problems: [
      {id: 'soccer-kit-scope', title: 'How do I compare soccer kit suppliers?', description: 'Send each supplier the same squad list. Compare the price per player for the same shirt, shorts, socks and printing. Check goalkeeper kits, samples and freight separately.'},
      {id: 'soccer-artwork', title: 'How do I separate home and away kits?', description: 'Give each colourway its own order line. Match authorised crest and sponsor files to each shirt and check number visibility on both designs.'},
      {id: 'soccer-repeat', title: 'What should a distributor keep for reorders?', description: 'Keep the approved sample reference, size chart, print positions and colours for each club. Flag new sponsors or number changes when you request a repeat quote.'},
    ],
    customization: [
      {id: 'soccer-crest', title: 'Team Crest and Sponsor Placement', audience: 'Authorized artwork', description: 'Confirm the placement and scale of buyer-authorized team and sponsor artwork.'},
      {id: 'soccer-roster', title: 'Player Names and Numbers', audience: 'Roster control', description: 'Prepare the approved player list and size breakdown before production planning.'},
      {id: 'soccer-sizing', title: 'Youth and Adult Sizing', audience: 'Schools and clubs', description: 'Confirm available sizes against the final roster during project consultation.'},
      {id: 'soccer-print', title: 'Sublimation and Customization', audience: 'Design review', description: 'Confirm the suitable printing and customization method for the approved soccer jersey design and material.'},
      {id: 'soccer-private-label', title: 'Private Label and Packaging', audience: 'Brands and distributors', description: 'For your own brand, check the neck label, hangtag and bag against one approved packing sample.', href: '/private-label-teamwear/', ctaLabel: 'Review Private Label'},
      {id: 'soccer-reorders', title: 'Reorders', audience: 'Ongoing programs', description: 'Reconfirm the current specification, materials, roster, quantity and schedule for a repeat order.'},
    ],
    sampleSteps: sharedSampleSteps,
    authorityLinks: sharedAuthorityLinks('soccer'),
    searchIntentLinks: [
      {id: 'soccer-wholesale-guide', audience: 'Supplier comparison', title: 'Wholesale Soccer Kit Sourcing', description: 'Compare supplier evaluation, samples, specifications and quality verification before requesting a quote.', href: '/resources/custom-soccer-kits-wholesale-guide/', ctaLabel: 'Read Wholesale Soccer Kit Guide'},
      {id: 'soccer-buying-guide', audience: 'Product planning', title: 'Soccer Jersey Buying Guide', description: 'Review kit components, customization, artwork, sizing and order information before preparing the project brief.', href: '/soccer-jersey-buying-guide/', ctaLabel: 'Soccer Jersey Buying Guide'},
      {id: 'soccer-oem', audience: 'Product development', title: 'Develop an OEM Soccer Jersey', description: 'Send a reference sample or artwork and your size chart. Agree who prepares the pattern, revises the artwork and approves the fit.', href: '/oem-soccer-apparel-manufacturer/', ctaLabel: 'Plan an OEM soccer jersey range'},
      {id: 'soccer-usa', audience: 'United States', title: 'Soccer Teamwear Supplier USA', description: 'Continue to the market page for USA clubs, academies, schools, distributors and sports organizations.', href: '/soccer-teamwear-supplier-usa/', ctaLabel: 'View USA Soccer Teamwear'},
      {id: 'soccer-uk', audience: 'United Kingdom', title: 'Soccer Teamwear Supplier UK', description: 'Continue to the market page for clubs, academies, schools and distributors in England, Scotland and Wales.', href: '/soccer-teamwear-supplier-uk/', ctaLabel: 'View UK Soccer Teamwear'},
      {id: 'soccer-australia', audience: 'Australia', title: 'Soccer Jersey Supplier Australia', description: 'Continue to the market page for Australian clubs, schools, leagues and distributors.', href: '/soccer-jersey-supplier-australia/', ctaLabel: 'Soccer Jersey Supplier Australia'},
    ],
    faqs: [
      {id: 'soccer-full-kit-faq', question: 'Can a soccer project include jerseys, shorts, socks and a goalkeeper kit?', answer: 'Yes. List outfield players and goalkeepers separately. Include shirt and shorts sizes, sock quantities and squad numbers. Tell us which items to quote and which goalkeeper colours you need.', pageIds: ['soccer']},
      {id: 'soccer-customization-faq', question: 'Can soccer jerseys include team crests, names and numbers?', answer: 'Yes. Buyer-authorized crests, sponsor artwork, player names and numbers can be included after placement and roster details are confirmed.', pageIds: ['soccer']},
      {id: 'soccer-sample-faq', question: 'How does soccer jersey sample approval work?', answer: 'Check the shirt and shorts against the size chart. Compare crest position and number contrast on each colourway, including the goalkeeper shirt. Record the approved sample reference and any changes before authorising bulk production.', pageIds: ['soccer']},
      {id: 'soccer-reorder-faq', question: 'What is checked before a soccer kit reorder?', answer: 'For a mid-season reorder, send the previous design reference, updated names and numbers, new sizes and quantities, and the date you need the kit. We will check current fabric availability, artwork and timing before confirming the order.', pageIds: ['soccer']},
      {id: 'soccer-minimum-faq', question: 'Can several squads share a wholesale soccer kit minimum?', answer: 'Ask for the minimum by design and colour before combining squads. Show home and away quantities separately and flag shared shorts or socks so they are counted only once. Request a separate check for goalkeeper shirts and later top-ups.', pageIds: ['soccer']},
      {id: 'soccer-quote-faq', question: 'What information is needed for a soccer kit quote?', answer: 'Send separate quantities for each home, away and goalkeeper design. List youth and adult sizes by garment, sock pairs and any spares. Include the squad list, authorised artwork, destination and required delivery date. Check the size chart and confirm the size mix, names and numbers before production.', pageIds: ['soccer']},
    ],
    primaryCta: {...ctas.quote, label: 'Request a Soccer Kit Quote'},
    secondaryCta: ctas.sample,
    geoDetails: {
      overview: [
        {label: 'Product Type', value: 'Custom Soccer Kits'},
        {label: 'Application', value: 'Soccer programs for your downstream teams, clubs and schools'},
        {label: 'Customization', value: 'Crests, authorized sponsor artwork, names, numbers and colors'},
        {label: 'Production Type', value: 'First kit order or mid-season replacements'},
        {label: 'Suitable For', value: channelAudience},
      ],
      specifications: [
        {label: 'Fabric', value: 'Describe the playing conditions and preferred shirt weight. Ask for fabric references to compare on the sample.'},
        {label: 'Printing Technology', value: 'Send authorised crest and sponsor files for each colourway. Ask which print method suits the fabric and how to check contrast.'},
        {label: 'Customization Options', value: 'Separate outfield and goalkeeper colours, numbers and sleeve lengths. Ask for a layout for each shirt.'},
        {label: 'Available Sizes', value: 'List youth and adult quantities by shirt and shorts size. Ask for garment measurements before matching sizes to the roster.'},
        {label: 'MOQ', value: 'Send quantities by squad, colourway and size range. Ask which lines count together and how minimums differ for the first order, goalkeeper kits and reorders.'},
        {label: 'Production Type', value: 'Mark each line as a new kit or a repeat. Ask for separate prices for the sample, bulk sets and spare pieces.'},
      ],
      recommendedFor: channelBuyers,
    },
  },
  {
    id: 'baseball',
    pageId: 'baseball',
    label: 'Baseball',
    priority: 20,
    canonicalPath: '/custom-baseball-softball-uniforms/',
    seoTitle: 'Custom Baseball Uniforms | Jerseys, Pants & Team Sets',
    seoDescription: 'Custom baseball uniforms for teamwear distributors, dealers, sportswear brands and custom resellers worldwide. Plan client orders, samples and reorders.',
    primaryKeyword: 'custom baseball uniforms',
    secondaryKeywords: ['baseball uniform manufacturer', 'custom baseball jerseys', 'baseball jersey manufacturer', 'baseball uniform supplier', 'custom sublimated baseball jerseys'],
    hero: {
      eyebrow: 'Custom Baseball Uniforms',
      title: 'Custom Baseball Uniform Manufacturer for Distributors and Brands',
      description: 'For teamwear distributors, dealers, sportswear brands and custom resellers worldwide managing ongoing team orders. Plan jerseys, pants and full uniform programs around your client brief, sample approval and reorder requirements.',
      primaryCtaId: 'free-mockup',
      secondaryCtaId: 'request-sample',
    },
    visualizationId: 'PV-BASEBALL-001',
    productSummaryTitle: 'Baseball Jersey, Baseball Pants and Full Baseball Uniform Options',
    productCards: [
      {id: 'baseball-jersey', title: 'Baseball Jersey', audience: 'Team identity', description: 'Confirm the jersey format, front and back artwork, team name, player number and construction requirements.'},
      {id: 'baseball-pants', title: 'Baseball Pants', audience: 'Complete game uniform', description: 'Plan matching pants around the agreed fit, construction, color and size requirements.'},
      {id: 'baseball-full-uniform', title: 'Full Baseball Uniform', audience: 'Jersey and pants', description: 'Coordinate the jersey and pants as one approved team uniform with optional matching program requirements.'},
      {id: 'baseball-front-back', title: 'Front and Back', audience: 'Artwork approval', description: 'Review the team name, logo, player name and number placement on both sides before sample approval.'},
      {id: 'baseball-youth', title: 'Youth, School and Club Programs', audience: 'Roster planning', description: 'Confirm sizes, player details, product combinations and packing needs for each program.'},
      {id: 'baseball-private-label', title: 'Private Label', audience: 'Brands and distributors', description: 'Confirm approved label, packaging and brand collection requirements during consultation.', href: '/private-label-teamwear/', ctaLabel: 'Discuss Private Label'},
    ],
    problems: [
      {id: 'baseball-complete-set', title: 'Does the project include more than a jersey?', description: 'Confirm jersey, pants and optional matching program requirements before quoting and design review.'},
      {id: 'baseball-construction', title: 'Will construction match the approved brief?', description: 'Review fabric, jersey format, pants, artwork and sizing through the sample process.'},
      {id: 'baseball-roster', title: 'Can player details stay organized?', description: 'Confirm player names, numbers and sizes against one approved roster before production.'},
    ],
    customization: [
      {id: 'baseball-sublimation', title: 'Sublimation and Decoration', audience: 'Project-specific method', description: 'Confirm the suitable decoration method against the approved artwork, construction and material.'},
      {id: 'baseball-team-name', title: 'Team Names and Player Numbers', audience: 'Roster identity', description: 'Prepare authorized artwork and the final player list for review.'},
      {id: 'baseball-fabric', title: 'Fabric and Construction', audience: 'Product specification', description: 'Confirm material, jersey format, pants construction and finishing details during project consultation.'},
      {id: 'baseball-sizing', title: 'Youth and Adult Sizing', audience: 'Teams, schools and clubs', description: 'Confirm available sizes against the final roster during project consultation.'},
      {id: 'baseball-packaging', title: 'Packaging', audience: 'Program delivery', description: 'Confirm individual, roster-grouped or brand packaging requirements before production planning.'},
      {id: 'baseball-reorders', title: 'Reorders', audience: 'Ongoing programs', description: 'Reconfirm the current specification, materials, player details, quantity and schedule for each repeat order.'},
    ],
    sampleSteps: sharedSampleSteps,
    authorityLinks: sharedAuthorityLinks('baseball'),
    faqs: [
      {id: 'baseball-full-set-faq', question: 'Can a baseball project include both jerseys and pants?', answer: 'Yes. Share whether the project needs jerseys, pants or a full uniform so product, sizing and customization requirements can be reviewed together.', pageIds: ['baseball']},
      {id: 'baseball-customization-faq', question: 'Can baseball uniforms include team names and player numbers?', answer: 'Yes. Buyer-authorized team artwork, player names and numbers can be included after the front and back placement and roster details are confirmed.', pageIds: ['baseball']},
      {id: 'baseball-sample-faq', question: 'How does baseball uniform sample review work?', answer: 'Button the sample jersey and check that the team name lines up across the front. Compare the pants waist and inseam with the agreed measurements. Keep the approved sample and size chart together for replacement orders.', pageIds: ['baseball']},
      {id: 'baseball-buyers-faq', question: 'Can POXIOL review youth, school, club and private-label baseball projects?', answer: 'Yes. The project path is adapted to the buyer type, roster, product combination, branding, packaging and approval requirements provided during consultation.', pageIds: ['baseball']},
      {id: 'baseball-replacement-faq', question: 'How do I reorder baseball pants without new jerseys?', answer: 'Send the previous order reference, pants colour, trim and quantities by waist and inseam. Ask whether the fabric and trim can still be matched and request a pants-only minimum before adding replacements to a team order.', pageIds: ['baseball']},
      {id: 'baseball-quote-faq', question: 'What information is needed for a baseball uniform quote?', answer: 'Share the jersey and pants requirements, quantity, size breakdown, authorized artwork, player list, destination and target date for project review.', pageIds: ['baseball']},
    ],
    primaryCta: ctas.mockup,
    secondaryCta: ctas.sample,
    geoDetails: {
      overview: [
        {label: 'Product Type', value: 'Custom Baseball Uniforms'},
        {label: 'Application', value: 'Baseball programs for your downstream teams, clubs and schools'},
        {label: 'Customization', value: 'Team names, logos, player names, numbers and approved graphics'},
        {label: 'Production Type', value: 'Jerseys only, full sets or replacement pieces'},
        {label: 'Suitable For', value: channelAudience},
      ],
      specifications: [
        {label: 'Fabric', value: 'Describe the jersey weight and pants fit you need. Ask which fabrics to compare for each piece.'},
        {label: 'Printing Technology', value: 'Send the team wordmark and jersey front style. Ask how the print will align across a button front.'},
        {label: 'Customization Options', value: 'Mark name, number and sleeve logo positions. Ask for a layout in the smallest size ordered.'},
        {label: 'Available Sizes', value: 'List jersey size, waist and inseam separately. Ask for youth and adult garment charts and available pants lengths.'},
        {label: 'MOQ', value: 'Separate jerseys, pants and extras by team and colour. Ask whether mixed sizes count together and what minimum applies to replacement pants.'},
        {label: 'Production Type', value: 'Identify new sets and repeat pieces. Ask for separate prices for a full set, a spare jersey and extra pants.'},
      ],
      recommendedFor: channelBuyers,
    },
  },
] as const

export function getCoreSport(id: CoreSportId): CoreSportDefinition {
  const sport = CORE_SPORTS.find((item) => item.id === id)
  if (!sport) throw new Error('Unknown core sport: ' + id)
  return sport
}

// Local integration policy: editorial positioning belongs to the approved core
// page; imported procurement facts stay with their existing source. This is not
// a CMS write or a validation of those facts for public release.
export function resolveCoreSportGeoDetails(id: CoreSportId, imported: GeoProductDetails): GeoProductDetails {
  const approved = getCoreSport(id).geoDetails
  const positioningLabels = ['Product Type', 'Application', 'Suitable For']
  return {
    ...imported,
    overview: imported.overview.map(row => positioningLabels.includes(row.label)
      ? approved.overview.find(candidate => candidate.label === row.label) || row
      : row),
    specifications: imported.specifications.map(row => {
      if (id !== 'basketball' || row.value !== consultation) return row
      if (row.label === 'Printing Technology') return {...row, value: 'Send artwork for each side. Ask which print method keeps both numbers legible without the opposite design showing through.'}
      if (row.label === 'MOQ') return {...row, value: 'List reversible and single-layer jerseys by team, colour and size. Ask which sizes can count together and whether shorts and top-ups have separate minimums.'}
      return row
    }),
    recommendedFor: approved.recommendedFor,
  }
}

export function getCoreSportMetadata(id: CoreSportId): Metadata {
  const sport = getCoreSport(id)
  const canonical = 'https://www.poxiol.com' + sport.canonicalPath
  return {
    title: sport.seoTitle,
    description: sport.seoDescription,
    alternates: {canonical},
    openGraph: {title: sport.seoTitle, description: sport.seoDescription, url: canonical, type: 'website'},
  }
}

export const CORE_SPORT_JOURNEY = V8_PROCESSES.journey
export const CORE_SPORT_MANUFACTURING = V8_PROCESSES.manufacturing
export const CORE_SPORT_QUALITY_CONTROL = V8_PROCESSES.qualityControl
