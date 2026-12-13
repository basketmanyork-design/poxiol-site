import type {CmsArticle, CmsFaqItem} from './types.ts'
import type {CmsPortableTextNode} from './portableText.ts'

export const samplingAnswer = 'For a standard sample, confirm the garment, quantity, sample fee and shipping cost with POXIOL. Eligible buyers can apply for one sample at no product charge, subject to review. The applicant pays international shipping. The bulk minimum depends on the product and customization requirements.'
export const sampleTiming = 'POXIOL confirms sample timing after reviewing the design, materials, construction and requested changes.'
const policyReviewedAt = '2026-12-13T00:00:00.000Z'

// Apply to the FAQ hub only. Keep question order, CMS visibility and the
// single rendered/structured FAQ list intact.
const reviewedAnswers = new Map([
  ['What is the minimum sample order?', samplingAnswer],
  ['How long does sample production take?', sampleTiming],
  ['How is sample timing confirmed?', 'Send the garment details, artwork, size and delivery destination. Ask for the sample schedule and transit time separately.'],
  ['What fabric GSM is recommended for professional basketball uniforms?', 'GSM measures fabric weight. Compare a swatch or finished sample for airflow, coverage and feel, especially when a reversible jersey has two layers. Confirm the fabric for your playing conditions.'],
  ['What is the acceptable size tolerance for custom sportswear?', 'Agree on the size chart, measurement points and permitted variation for each garment before production. If a measurement differs, share a photo showing the measuring tape and the approved chart for review.'],
  ['Can POXIOL support custom neck tags and branded packaging?', 'Send your artwork, label position, hangtag and barcode details, and bag requirements. Confirm availability, quantities and costs with the quotation, then review the agreed details on the sample.'],
  ['How do I know if a teamwear supplier is a real factory?', 'Ask who cuts, prints, sews and inspects the garments. Request verifiable records for the relevant facility and product, and confirm which company signs the order. Sample speed alone cannot establish factory ownership.'],
  ['Does POXIOL provide factory audit reports?', 'Specify the report, issuing organization, product scope and date range you require. Ask which records are available and authorized for review before placing an order.'],
])

export function reviewBuyerFaq(item: CmsFaqItem): CmsFaqItem {
  const answer = reviewedAnswers.get(item.question)
  return answer ? {...item, answer} : item
}

// Match known conflicting copy only in the MOQ guide. Never apply these repairs
// to unrelated articles, or replace a corrected CMS paragraph just by its key.
function reviewText(text: string) {
  return text
    .replace(/(?:For custom teamwear,\s*)?the sample minimum is (?:one|1) set[^.\n]*\.?/gi, samplingAnswer)
    .replace(/produce one set/i, 'confirm the sample quantity and cost')
    .replace(/Production scheduling is confirmed after project approval after sample or artwork approval\.?/i, 'Confirm the bulk schedule after sample or artwork approval, once sizes, quantities and packaging are agreed.')
    .replace(/Size tolerance:\s*±2 cm\.?/i, 'Agree on measurement points and tolerances for each garment before approval.')
    .replace(/Use the related product, case-study and FAQ links below to prepare a complete inquiry before requesting a quotation\./i, 'Use the product guides and planning scenarios below to prepare your brief.')
}

function reviewBlock(node: CmsPortableTextNode): CmsPortableTextNode {
  if (node._type === 'tableBlock') {
    return {...node, rows: node.rows?.map(row => {
      const [label, value] = row.cells ?? []
      if (label === 'Bulk production' && value === 'Confirmed after design, material and project review') {
        return {...row, cells: [label, 'Confirm the schedule after approving artwork, quantities and sizes.']}
      }
      if (label === 'Size tolerance' && value === '±2 cm') {
        return {...row, cells: [label, 'Agree on tolerances by garment and measurement point.']}
      }
      return row
    })}
  }
  if (node._type !== 'block') return node
  const text = node.children?.map(child => child.text).join('') || ''
  const revised = node._key === 'moq-sample-2' && /^Sample quantity is confirmed for the project\.?$/.test(text)
    ? 'Review the [sample application requirements](/sample-order/) before requesting a sample.'
    : reviewText(text)
  return revised === text ? node : {...node, children: [{text: revised}]}
}

export function reviewMoqGuide(article: CmsArticle): CmsArticle {
  if (article.slug !== 'custom-teamwear-moq-production-time') return article
  const bodyBlocks = article.bodyBlocks?.map(reviewBlock)
  const body = bodyBlocks?.length
    ? bodyBlocks.flatMap(node => node._type === 'block' ? [node.children?.map(child => child.text).join('')] : []).join('\n')
    : reviewText(article.body)
  const timing = 'How is sample timing confirmed?'
  return {
    ...article,
    updatedAt: article.updatedAt && Date.parse(article.updatedAt) > Date.parse(policyReviewedAt)
      ? article.updatedAt
      : policyReviewedAt,
    body,
    bodyBlocks,
    sections: article.sections.map(section => ({
      ...section,
      content: Array.isArray(section.content) ? section.content.map(reviewText) : reviewText(section.content),
    })),
    faqs: article.faqs
      .filter((faq, i, all) => faq.question !== timing || i === all.findIndex(other => other.question === timing))
      .map(faq => faq.question === timing ? {...faq, answer: sampleTiming} : faq),
  }
}
