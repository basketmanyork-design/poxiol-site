import type {SportsPageData} from './sports-pages'

type TrainingCard = SportsPageData['productTypes'][number]

// These four CMS cards and their customization rows currently share a shirt
// description. Only replace the known template, keeping later editorial changes.
const shirtTemplate = 'Performance training shirt with lightweight moisture-wicking fabric, raglan sleeves, and custom sublimation.'
const options = new Map<string, {description: string; brief: TrainingCard}>([
  ['Warm Up Jackets', {
    description: 'For sidelines and warm-ups, specify the layer worn underneath. Ask for jacket measurements over that layer and a price for the jacket alone.',
    brief: {title: 'Jacket fit and crest position', description: 'Mark the chest logo on the mockup. Check the sleeve length, zip clearance and room to move over the team shirt.'},
  }],
  ['Training Tops', {
    description: 'For high-intensity practice, ask which moisture-wicking fabrics suit your print. Review a sample for weight, feel and movement before ordering.',
    brief: {title: 'Practice shirt fabric and print', description: 'Share the sleeve cut, club colours and authorised artwork. Ask to see the proposed print on the actual fabric and check it after washing.'},
  }],
  ['Team Travel Suits', {
    description: 'List the layers players and coaches need for travel. Separate staff colours and sizes from the player order so each group can compare costs.',
    brief: {title: 'Staff and player branding', description: 'Mark the pieces that need initials, staff titles or sponsor logos. Specify whether you want each set packed by size or by person.'},
  }],
  ['Tracksuits', {
    description: 'For a two-piece training suit, list jacket and pants sizes separately. Compare the price per set with the cost of extra pants or spare jackets.',
    brief: {title: 'Matching tops and pants', description: 'Give the jacket and pants the same design reference. Check how the colours and graphics line up when the sample is worn as a set.'},
  }],
])

const optionFor = (card: TrainingCard) => card.description === shirtTemplate
  ? options.get(card.title.replace(/^Training Wear /, ''))
  : undefined

export function prepareTrainingWear(data: SportsPageData | null): SportsPageData | null {
  if (!data || data.slug !== 'products/training-wear') return data
  const relatedGuides = [...(data.relatedGuides || [])]
  const procurementTable = [...data.procurementTable]
  // Keep the buying details together in one accessible table on this page.
  for (const row of [
    {item: 'Minimum order', specification: 'List player and staff quantities by style, colour and size. Ask if youth and adult sizes count together and if spare jackets or pants have separate minimums.'},
    {item: 'Production type', specification: 'For OEM or private label orders, share label artwork and packing instructions for review.'},
  ]) {
    if (!procurementTable.some(item => item.item === row.item)) procurementTable.push(row)
  }
  for (const guide of [
    {title: 'Compare training fabrics', href: '/fabric-guide/'},
    {title: 'Check fabric options for each layer', href: '/customization/fabric-options/'},
    {title: 'Plan names, initials and numbers', href: '/customization/logo-name-number/'},
    {title: 'Plan private labels and packing', href: '/private-label-teamwear/'},
    {title: 'Check sample and bulk order timing', href: '/resources/custom-teamwear-moq-production-time/'},
  ]) {
    if (!relatedGuides.some(item => item.href === guide.href)) relatedGuides.push(guide)
  }
  const faqs = [...data.faqs]
  const replacement = {
    question: 'How can I reorder one part of a team tracksuit?',
    answer: 'Send the approved set reference and mark which jackets or pants you need by size. Keep the original trim and fabric references. Ask to compare the new colour against the retained garment and check the minimum for that piece before ordering.',
  }
  if (!faqs.some(faq => faq.question === replacement.question)) faqs.push(replacement)
  return {
    ...data,
    metaTitle: 'Custom Training Wear & Team Tracksuits | POXIOL',
    metaDescription: 'Order custom training tops, warm-up jackets and tracksuits for clubs, schools and brands. Compare set prices, fabric options and sample details.',
    eyebrow: 'Clubs, schools and brands',
    h1: 'Custom Training Wear',
    heroText: 'Choose training tops, warm-up jackets or full tracksuits. For a team quote, send the quantity and sizes for each piece.',
    heroProofPoints: ['Youth and adult sizes', 'Team logos', 'Sample review'],
    procurementTable,
    productTypes: data.productTypes.map(card => {
      const option = optionFor(card)
      return option ? {...card, description: option.description} : card
    }),
    features: data.features.map(card => optionFor(card)?.brief || card),
    checklist: data.checklist || {
      title: 'How do I compare training suit quotes?',
      intro: 'Ask for a price per set and a separate price for each extra piece. Give each supplier the same details.',
      items: [
        'List quantities by style and colour, with jacket and pants sizes shown separately.',
        'If you need a moisture-wicking training suit, ask which fabrics are available for each piece and how to check them on a sample.',
        'Send club artwork and specify logo placement, initials and packaging by team.',
        'Include sample requirements, delivery destination and the date you need the order.',
      ],
    },
    faqs: faqs.map(faq => faq.question === 'What is the minimum order quantity for custom training wear?'
        && faq.answer.startsWith('Sample order support is available for design and quality confirmation.')
      ? {...faq, answer: 'Ask us to confirm the minimum for each style and colour. List tops, jackets and pants separately, including the size mix. Sample approval and bulk quantities are reviewed separately. Fabric, artwork and packing affect the quote.'}
      : faq),
    relatedGuides,
  }
}
