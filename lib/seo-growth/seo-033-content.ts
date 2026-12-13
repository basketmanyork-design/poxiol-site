export type DecisionRow = {
  option: string
  startingPoint: string
  confirm: string
  nextStep: string
}

export type DecisionLink = {
  label: string
  href: string
}

export type BuyerDecisionContent = {
  id: string
  eyebrow: string
  title: string
  answer: string
  rows: readonly DecisionRow[]
  checklist: readonly string[]
  links: readonly DecisionLink[]
}

export const SEO033_BASKETBALL_CONTENT = {
  id: 'basketball-order-planning',
  eyebrow: 'Basketball Order Planning',
  title: 'Choose the Basketball Uniform Path Before You Request a Quote',
  answer: 'Compare prices per jersey or per set. Check whether each quote covers shorts, names and numbers on both sides, sample fees and shipping. Share your destination and required delivery date so we can review production and transit separately.',
  rows: [
    {
      option: 'Jersey and shorts set',
      startingPoint: 'Jersey only, or a jersey and matching shorts.',
      confirm: 'List each garment and quantity separately, including any spare jerseys.',
      nextStep: 'Ask for the price per piece or per complete set.',
    },
    {
      option: 'Reversible set',
      startingPoint: 'Two playable sides for home and away games.',
      confirm: 'Specify reversible jerseys with single-sided or reversible shorts. Mark names and numbers for each side.',
      nextStep: 'Review both designs and check number contrast on the sample.',
    },
    {
      option: 'Single-layer set',
      startingPoint: 'One playing side in a team color.',
      confirm: 'Choose the fabric and fit. Provide authorized artwork and confirm front and back placement.',
      nextStep: 'Check trim, print and fit before bulk approval.',
    },
    {
      option: 'Personalized roster',
      startingPoint: 'Mix youth and adult sizes on one roster.',
      confirm: 'List jersey size and shorts size separately for each player. Check measurements against the size chart.',
      nextStep: 'Approve one roster with final spelling, numbers and sizes.',
    },
    {
      option: 'Private-label or reorder planning',
      startingPoint: 'A branded collection or a repeat run.',
      confirm: 'Share label and packaging artwork or the previous design reference, new sizes, quantities and date.',
      nextStep: 'Reconfirm fabric availability, cost and timing before each reorder.',
    },
  ],
  checklist: [
    'Product structure',
    'Expected quantity',
    'Size breakdown',
    'Final names and numbers',
    'Authorized logos and color direction',
    'Sample expectation',
    'Destination',
    'Required in-hand date',
  ],
  links: [
    {label: 'Basketball Uniform Ordering Guide', href: '/guides/how-to-order-custom-basketball-uniforms/'},
    {label: 'Plan a Sample Order', href: '/sample-order/?product=Basketball+Uniforms&sport=Basketball&source=%2Fproducts%2Fbasketball-uniforms%2F#sample-request-form'},
    {label: 'Review the Quality Control Process', href: '/quality-control-process/'},
    {label: 'Request a Basketball Project Quote', href: '/get-quote/?product=Basketball+Uniforms&sport=Basketball&source=%2Fproducts%2Fbasketball-uniforms%2F#quote-form'},
  ],
} satisfies BuyerDecisionContent

export const SEO033_OEM_ODM_CONTENT = {
  id: 'oem-odm-project-planning',
  eyebrow: 'OEM/ODM Project Planning',
  title: 'Choose the Development Path Before You Request a Quote',
  answer: 'Choose OEM when the product, artwork and specification direction are already defined. Choose ODM when the concept, range structure or open product decisions still need development review. POXIOL confirms the appropriate path after reviewing the actual project brief.',
  rows: [
    {
      option: 'OEM',
      startingPoint: 'The buyer already has a reference style, artwork, product or technical direction.',
      confirm: 'Construction, materials, customization, sizes, quantity, packaging and target date.',
      nextStep: 'Open-point review followed by a mockup, sample or quotation decision.',
    },
    {
      option: 'ODM',
      startingPoint: 'The buyer has a target market, sport category, collection goal or design direction but still has open product decisions.',
      confirm: 'Product scope, range structure, reference direction, authorized brand inputs, quantity and target date.',
      nextStep: 'Concept and range review followed by an agreed development step.',
    },
  ],
  checklist: [
    'Buyer or company type',
    'Target market',
    'Sport category',
    'Product range',
    'Reference style or technical input',
    'Authorized logos and brand assets',
    'Estimated quantity',
    'Size requirements',
    'Label and packaging requirements',
    'Destination',
    'Required in-hand date',
  ],
  links: [
    {label: 'OEM/ODM Sportswear Manufacturing Guide', href: '/guides/oem-odm-sportswear-manufacturing-guide-for-brands/'},
    {label: 'Review Private Label Teamwear', href: '/private-label-teamwear/'},
    {label: 'Plan a Sample Order', href: '/sample-order/?product=OEM+%2F+ODM+Teamwear&source=%2Foem-odm%2F#sample-request-form'},
    {label: 'Discuss an OEM/ODM Project', href: '/get-quote/?product=OEM+%2F+ODM+Teamwear&source=%2Foem-odm%2F#quote-form'},
  ],
} satisfies BuyerDecisionContent
