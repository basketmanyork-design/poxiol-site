import type {CmsArticle} from '@/lib/cms/types'

export const WEEK3_GUIDE_SLUGS = [
  'custom-basketball-uniform-manufacturer-guide',
  'custom-soccer-kits-wholesale-guide',
] as const

export type Week3GuideSlug = (typeof WEEK3_GUIDE_SLUGS)[number]

type GuideContent = Pick<CmsArticle, 'title' | 'eyebrow' | 'sections' | 'faqs' | 'relatedProducts' | 'relatedCategories'> & {
  slug: Week3GuideSlug
  description: string
  furtherReading: CmsArticle['relatedArticles']
}

// Share publishing metadata only. A previous review does not cover new copy.
function makeGuide({description, furtherReading, ...guide}: GuideContent): CmsArticle {
  return {
    ...guide,
    excerpt: description,
    intro: guide.slug === 'custom-soccer-kits-wholesale-guide'
      ? 'A procurement guide for clubs, schools, distributors and brands comparing custom soccer kit suppliers, samples, specifications and quality verification.'
      : description,
    body: '',
    articleType: 'resource',
    author: 'POXIOL Editorial Team',
    updatedAt: guide.slug === 'custom-soccer-kits-wholesale-guide' ? '2026-12-15T00:00:00.000Z' : '2026-12-13T00:00:00.000Z',
    methodology: 'Claims are conditional and should be confirmed against the buyer specification, representative sample and written supplier record.',
    references: [],
    relatedCaseStudies: [],
    relatedArticles: [
      ...furtherReading,
      {label: 'Certificates & Testing', href: '/certificates-testing/'},
      {label: 'B2B Sourcing FAQ', href: '/guides/b2b-sourcing-faq/'},
    ],
    cta: {label: 'Request a project review', href: '/get-quote/'},
    secondaryCta: {label: 'Request a free mockup', href: '/free-mockup/'},
    seo: {
      title: guide.title,
      description,
      canonicalUrl: 'https://www.poxiol.com/resources/' + guide.slug + '/',
      focusKeyword: guide.title,
      schemaType: 'Article',
    },
    displayOrder: 900,
  }
}

export const week3Guides: CmsArticle[] = [
  makeGuide({
    slug: 'custom-basketball-uniform-manufacturer-guide',
    title: 'Custom Basketball Uniform Manufacturer Guide',
    description: 'A procurement guide for comparing basketball uniform suppliers through construction, sample approval, quality checks and written order requirements.',
    eyebrow: 'Basketball sourcing',
    sections: [
      {
        title: 'How to compare basketball uniform manufacturers',
        content: 'Ask each manufacturer to quote the same roster and the same uniform construction. A reversible jersey with single-sided shorts, two separate jerseys with one pair of shorts and a fully reversible set cover different needs. Compare the total cost of dressing the team, including spare pieces, printing, samples and delivery.',
      },
      {
        title: 'Choose what each player receives',
        content: [
          'One playing colour. List a single-layer jersey and add shorts only for players who need them. Specify whether shorts carry a team mark or player number.',
          'Two playing colours in one jersey. Give the supplier separate artwork for each side. State whether the quote should include reversible shorts or a single pair that works with both colours.',
          'Separate home and away jerseys. Request an item count by colour and check which tops share shorts. A price per jersey alone will understate the cost of this option.',
        ],
      },
      {
        title: 'Build a roster the cutting and printing teams can use',
        content: 'For a distributor handling several clubs, give each team its own sheet and design reference. Use one row per player with a roster ID, youth or adult size range, jersey size, shorts size, print name and number. Mark the playing sides that need each print. Check repeated numbers within the same team and flag spare pieces that should stay blank.',
      },
      {
        title: 'Check movement and number contrast on the sample',
        content: [
          'Measure the chest width and jersey length against the agreed chart. Confirm how the manufacturer measures the waistband and shorts length.',
          'Try a shooting motion in the sample. Check whether the armholes pull, the hem rides up or the neckline rubs. Review trim and seam finish on both sides of a reversible jersey.',
          'Turn the jersey inside out and inspect each design under similar lighting. Check number contrast from a distance and look for artwork showing through from the opposite side.',
        ],
      },
      {
        title: 'Ask what the fabric weight describes',
        content: 'A fabric weight in GSM describes mass per square metre. Ask which fabric and which layer the figure covers. To compare a single-layer and a reversible design, request finished samples in the same size and compare weight, drape and comfort with the trims attached.',
      },
      {
        title: 'Sign off each team before bulk production',
        content: 'Keep a dated copy of the sample measurements, both artwork views and the final roster. Ask who checks spelling and number placement, what measurement variation is acceptable and how the supplier records any corrections. For a branded range, approve the label artwork and placement before confirming production.',
      },
      {
        title: 'Make the packing list useful on delivery day',
        content: 'Request a packing list by team, kit size and player reference. Count jerseys and shorts separately so a different shorts size or a spare top does not look like a missing uniform. Confirm any packing charges, destination requirements and shipping method before accepting a delivery plan.',
      },
      {
        title: 'Keep a reference for mid-season additions',
        content: 'Save the approved colour reference, garment measurements and print files alongside the original order number. When a new player joins, send the new sizes and number. Ask the manufacturer to reconfirm material availability, minimums and timing for that smaller run.',
      },
    ],
    faqs: [
      {question: 'How should I compare a jersey-only quote with a basketball set quote?', answer: 'Add the required shorts, player printing and spare garments to the jersey-only offer. Check sample fees, packing and freight on both offers before comparing the totals.'},
      {question: 'Can I use the same size code for youth and adult basketball uniforms?', answer: 'Keep youth and adult ranges separate. A medium can have different chest and length measurements in each range. Use the chart for the garment you are ordering.'},
      {question: 'Does a reversible jersey always come with reversible shorts?', answer: 'No. Specify the shorts construction on its own quotation line and identify which team colours, logos or numbers belong on each side.'},
      {question: 'What if a player changes numbers after sample approval?', answer: 'Identify the affected team, roster row and artwork version. Ask whether printing has started and confirm any cost or scheduling change in writing before replacing the original instruction.'},
    ],
    relatedProducts: [
      {label: 'Basketball Uniforms', href: '/products/basketball-uniforms/'},
      {label: 'Basketball Product Range', href: '/products/basketball-uniforms/'},
    ],
    relatedCategories: [{label: 'Basketball manufacturing FAQ', href: '/faq/'}],
    furtherReading: [
      {label: 'Compare single-layer and reversible sets', href: '/guides/reversible-vs-single-layer-basketball-uniforms/'},
      {label: 'Check basketball uniform measurements', href: '/guides/basketball-uniform-size-guide/'},
      {label: 'Review the basketball quote breakdown', href: '/guides/custom-basketball-uniform-cost-factors/#quote-breakdown'},
    ],
  }),
  makeGuide({
    slug: 'custom-soccer-kits-wholesale-guide',
    title: 'Custom Soccer Kits Wholesale Guide',
    description: 'Compare wholesale soccer kits per player. Use a worked example to count home and away shirts, shared shorts and sock pairs before requesting itemised quotes.',
    eyebrow: 'Club and academy purchasing',
    sections: [
      {
        title: 'What does a wholesale soccer kit include?',
        content: 'Ask for a written list of the items in each kit. A shirt-only offer, a shirt and shorts bundle and a full football kit with socks have different costs. Give each supplier the same squad breakdown, then compare the price per player for the same items. Quote goalkeeper kits and spare pieces separately.',
      },
      {
        title: 'Separate outfield players and goalkeepers',
        content: [
          'Outfield players. Group shirts and shorts by age range, size and colour. Record how many players need a full kit and how many only need a replacement shirt.',
          'Goalkeepers. Identify the shirt colour, sleeve preference and number for each keeper. Confirm whether shorts and socks are part of the keeper request and check the colours against the outfield kit.',
          'Socks. List sock pairs by size and colour. Ask for plain and custom versions on separate lines if you need a crest, initials or stripes.',
        ],
      },
      {
        title: 'Count home and away pieces without double ordering',
        content: 'If a club uses the same shorts for home and away matches, list two shirts and one pair of shorts per player who needs both shirts. Count socks according to the actual colour change. Put spare pairs on a separate line so the supplier can price replacements without adding another full kit.',
      },
      {
        title: 'Match sponsor artwork to each squad',
        content: 'A junior academy and a senior side may share a crest but use different sponsor graphics. Label each authorised file with the squad, kit colour and print position. Check the shortest shirt size for space around the chest badge, sponsor mark and player number before approving the layout.',
      },
      {
        title: 'Review a complete kit sample',
        content: [
          'Lay the shirt, shorts and socks together. Check how their colours look across different materials and confirm the agreed colour reference for each piece.',
          'Compare shirt length and chest width with the size chart. Check the shorts waistband, leg length and number position on the matching size.',
          'Inspect the crest edges and sponsor print. Ask which decoration method the supplier proposes for each fabric and whether the sample uses the intended bulk process.',
        ],
      },
      {
        title: 'Get an itemised wholesale offer',
        content: 'Ask for the minimum quantity per design or colour and whether youth and adult quantities can be combined. Request separate costs for shirt and shorts printing, goalkeeper variations, custom socks, branded packaging, sample delivery and bulk freight. Confirm the currency, destination and any charges excluded from the offer.',
      },
      {
        title: 'Plan the handover to coaches or retailers',
        content: 'For a club, request cartons grouped by squad with home, away and goalkeeper quantities marked. For retail, specify the size labels, barcodes and bag contents. Ask for the inspection record and carton breakdown before dispatch, including how shortages or mismatched sizes will be handled.',
      },
      {
        title: 'Work back from the first fixture',
        content: 'Give the supplier the date the team needs the kits in hand. Ask for separate estimates for sample review, production after approval and transit to the delivery address. Keep the approved design files and squad list for later replacements, then confirm current fabric and sock availability when you reorder.',
      },
    ],
    faqs: [
      {question: 'How do I calculate a comparable price per outfield player?', answer: 'Add the agreed outfield garments and printing, then divide that subtotal by the number of outfield players receiving the same kit. Compare goalkeeper items, spares and shared shipping charges separately.'},
      {question: 'Can our club order different sock sizes within one shirt size?', answer: 'Send sock quantities by the supplier’s sock size ranges. Ask the supplier to confirm the mix and whether packing socks with individual shirts changes the price.'},
      {question: 'What changes if our away shirt has another sponsor?', answer: 'Provide the authorised away artwork and a marked placement view. Request a separate print cost and approve the away layout on its own shirt colour.'},
      {question: 'How should a distributor handle an extra goalkeeper order?', answer: 'Use the original keeper design reference and specify the new size, number and required pieces. Check the current minimum, colour availability and delivery estimate before confirming the addition.'},
    ],
    relatedProducts: [
      {label: 'Soccer Product Range', href: '/products/soccer-jerseys/'},
      {label: 'Academy size runs', href: '/custom-soccer-uniforms-for-academies/'},
    ],
    relatedCategories: [{label: 'Factory and quality process', href: '/quality-control-process/'}],
    furtherReading: [
      {label: 'Choose soccer jersey materials and sizing', href: '/soccer-jersey-buying-guide/'},
      {label: 'Plan a private label soccer range', href: '/oem-soccer-apparel-manufacturer/'},
    ],
  }),
]

export function getWeek3GuideBySlug(slug: string): CmsArticle | null {
  return week3Guides.find((guide) => guide.slug === slug) || null
}
