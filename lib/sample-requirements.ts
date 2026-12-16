import {contextFromPage, contextualInquiryHref} from './inquiry-context.ts'
import type {ProductLine} from './procurement-inquiry.ts'

export function sampleRequirementsLink(products: ProductLine[]) {
  const lines = products.filter(line => line.product.trim() && line.product !== 'Other')
  const first = lines[0]?.product ?? ''
  // Read through the contact form's public catalogue allow-list. Typed product
  // names, references, quantities and contact details stay in the original tab.
  const {product} = contextFromPage('/contact/', new URLSearchParams({product:first}).toString())
  const href = contextualInquiryHref('/contact/#contact-form', {source:'/sample-order/', product})
  const list = lines.map(line => {
    const count = /^[1-9]\d{0,5}$|^1000000$/.test(line.quantity)
      ? ' · ' + line.quantity + ' ' + (line.quantity === '1' ? line.unit.slice(0,-1) : line.unit) : ''
    return line.product.trim() + count
  }).join('\n')
  return {href, product, list}
}
