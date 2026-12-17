import {contextFromPage, contextualInquiryHref, type InquiryContext} from './inquiry-context.ts'
import type {BulkEstimate, ProductLine} from './procurement-inquiry.ts'

const named = (line: ProductLine) => Boolean(line.product.trim() && line.product.trim() !== 'Other')

// The public link represents the current first item only. Recheck it against
// the contact catalogue and discard the previous sport/style on a change.
export function questionContext(products: ProductLine[], entry: Partial<InquiryContext>) {
  const product = products.find(named)?.product ?? ''
  const styleOnly = !entry.product && Boolean(entry.style) && products.every(line => !line.product.trim())
  const unchanged = styleOnly || Boolean(product && product === entry.product)
  const query = new URLSearchParams({
    source: entry.source || '', product,
    sport: unchanged ? entry.sport || '' : '',
    style: unchanged ? entry.style || '' : '',
  })
  const current = contextFromPage('/contact/', query.toString())
  // Only the existing, filtered on-site campaign fields can follow this handoff.
  return entry.adsAttribution ? {...current, adsAttribution: entry.adsAttribution} : current
}

export type ListOptions = {includeReferences?:boolean; includeBulk?:boolean}

function count({quantity, unit}: BulkEstimate) {
  if (!/^(?:[1-9]\d{0,5}|1000000)$/.test(quantity) || (unit !== 'pieces' && unit !== 'sets')) return ''
  return quantity + ' ' + (quantity === '1' ? unit.slice(0,-1) : unit)
}

// The buyer can review these lines locally and explicitly copy them. Never
// include the list, private references or estimates in a URL or an event.
export function questionList(products: ProductLine[], options: ListOptions = {}) {
  return products.filter(named).map(line => {
    const quantity = count({quantity: line.quantity.trim().replace(/^0+(?=\d)/,''), unit: line.unit})
    const reference = options.includeReferences && line.sampleStyle?.trim()
    const bulk = options.includeBulk && line.bulk && count(line.bulk)
    return [
      line.product.trim(),
      quantity && (options.includeBulk ? 'Sample ' : '') + quantity,
      reference && 'Ref ' + reference,
      bulk && 'Estimated bulk ' + bulk,
    ].filter(Boolean).join(' · ')
  }).join('\n')
}

export function hasInvalidEstimate(products: ProductLine[]) {
  return products.some(line => named(line) && line.bulk?.quantity && !count(line.bulk))
}

export function sampleRequirementsLink(products: ProductLine[], options: ListOptions = {}) {
  const {product} = questionContext(products, {})
  const href = contextualInquiryHref('/contact/#contact-form', {source:'/sample-order/', product})
  return {href, product, list:questionList(products,options)}
}
