import {createHash} from 'node:crypto'
import type {CmsArticle} from './types'

// Only replace the four original boilerplate documents. The fingerprints cover
// the published, normalized Portable Text and FAQ copy, excluding whitespace.
// A later CMS edit, an unpublished page, or a non-text block takes precedence.
const guides = [
  {
    slug: "basketball-uniform-size-guide",
    type: "guide",
    bodyHash: "f8b2e0e28f602c9b62be0eff6ab231f09de5c47c4ceb3de0cd2f4ca295bdba90",
    faqHash: "6c670f63b2c2c3edb665a84df2c9ba72b9e76a71a49f333b714bacb1f51c613f",
    title: "Basketball Uniform Size Guide | Measure Jerseys and Shorts",
    description: "Measure a jersey and shorts that fit, compare finished garment measurements and build a basketball roster with separate top and bottom sizes.",
    sections: [
      {
        title: "How to measure a jersey",
        content: "Lay a clean jersey flat without stretching it. Record chest width straight across from underarm to underarm. Measure length from the high shoulder point beside the collar to the hem. Compare both numbers with the same measurement points on the supplier’s chart."
      },
      {
        title: "Shorts and fit checks",
        content: [
          "Record the flat waistband width at rest. Note whether the chart uses a flat width, a full circumference or a body measurement.",
          "Measure the inseam from the crotch seam to the leg opening. Compare the rise and leg opening if players want a different cut.",
          "Try the proposed size during a shooting motion and a defensive stance. Check coverage, armholes and waistband movement."
        ]
      },
      {
        title: "Build the team size sheet",
        content: "Use one row per player reference. Keep jersey size, shorts size, number, youth or adult range, and fit notes in separate columns. Add a column for the confirmed sample size. Sum each garment separately so mismatched sets are easy to spot."
      }
    ],
    faqs: [
      {
        question: "Can I use one size for the full basketball set?",
        answer: "Only when both pieces fit. Ask whether mixed top and bottom sizes can be supplied, and record the two selections separately."
      },
      {
        question: "What if a player falls between sizes?",
        answer: "Compare both sample sizes in motion and check the player’s preferred length. Ask about any custom length adjustment and cost before confirming the size sheet."
      }
    ],
    links: [
      {
        label: "Review basketball uniforms",
        href: "/products/basketball-uniforms/"
      },
      {
        label: "Prepare a team roster",
        href: "/blog/custom-team-uniform-roster-checklist/"
      }
    ]
  },
  {
    slug: "sublimation-printing-guide",
    type: "guide",
    bodyHash: "f4d4a745f79c9e75d0d8cf3d0f87fa0192b231acfa72c4e0254780350a547efc",
    faqHash: "33d96747e633bf98c4aed6a6909131bc5f039f7f4da4cfa4c9f3d167b61e2d7c",
    title: "Sublimation Printing for Team Jerseys | Artwork and Proofs",
    description: "Check team colors, sponsor logos and player numbers on sublimated jerseys. Learn what to review on a fabric proof and a sewn sample before approval.",
    sections: [
      {
        title: "What does sublimation do?",
        content: "Dye sublimation uses heat to transfer a design into compatible fibers. For a full jersey print, the artwork can include background patterns, logos and numbers. The base fabric, artwork and printing process all affect how that design looks on the finished shirt."
      },
      {
        title: "Check the artwork at actual size",
        content: [
          "Supply approved sponsor files and a color reference. Identify the marks that must stay clear of seams, collars and armholes.",
          "Inspect the smallest shirt layout as well as a large size. Look for fine outlines, long surnames and double-digit numbers that crowd the panel edges.",
          "Ask for a printed swatch on the intended fabric. Compare it under the same light as your approved reference."
        ]
      },
      {
        title: "Approve a sewn sample",
        content: "Lay the front and back flat, then check the design while the shirt is worn. Look for cropped marks, print alignment across panels and number contrast from a distance. Record the approved artwork version, fabric and color reference for the next run."
      }
    ],
    faqs: [
      {
        question: "Can I use the same print on cotton and polyester?",
        answer: "Ask which process suits each fabric. Standard dye sublimation is suited to polyester. A cotton garment may need a different decoration method and its own sample."
      },
      {
        question: "Do extra colors or individual names change the price?",
        answer: "Ask the supplier to separate artwork preparation, printing, roster changes and optional trims in the quote. The number of colors alone cannot establish the final cost."
      }
    ],
    links: [
      {
        label: "Compare fabric options",
        href: "/resources/sports-uniform-fabric-guide/"
      },
      {
        label: "Check names and numbers",
        href: "/customization/logo-name-number/"
      }
    ]
  },
  {
    slug: "private-label-teamwear-launch-checklist",
    type: "resource",
    bodyHash: "18dc430ab673d9de986d80dd8dcbd3a5ad63a5065083d0b77ec589ec1f08b3a1",
    faqHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    title: "Private Label Teamwear Launch Checklist | POXIOL",
    description: "A launch checklist for private label teamwear: OEM/ODM production, labels, hangtags, packaging and repeat order support for sportswear brands.",
    sections: [
      {
        title: "Start with a SKU list",
        content: "Assign a unique stock code to each style, color and size. Match it to the garment design, the size label, the hangtag and the outer bag. Use one sample SKU to test the entire packing process before approving the range."
      },
      {
        title: "Test a packed sample",
        content: [
          "Match the neck label to the actual garment size and the approved brand artwork. Check placement and comfort while the garment is worn.",
          "Compare the hangtag and bag sticker with the same SKU. Scan the barcode with your own inventory system and check that it opens the correct item.",
          "Unpack one unit as a customer would. Verify the folding direction, bag, inserts and size marking. Photograph the approved arrangement."
        ]
      },
      {
        title: "Keep a reorder record",
        content: "Keep the dated label artwork, approved sample reference, packing photo and SKU table together. For repeat orders, mark any revised artwork and specify whether unused packaging from the earlier version can still be used."
      }
    ],
    faqs: [
      {
        question: "Should labels and bags share the garment minimum?",
        answer: "Ask for the garment, label, hangtag and bag minimums separately. Confirm any setup charges and how unused packaging will be handled."
      },
      {
        question: "Who checks the care label before launch?",
        answer: "Assign a named approver on the brand side. Match the submitted copy to the selected fabric, actual care instructions and destination requirements before printing."
      }
    ],
    links: [
      {
        label: "Compare label and packing options",
        href: "/private-label-teamwear/#label-options"
      },
      {
        label: "Choose an OEM or ODM brief",
        href: "/oem-odm/"
      }
    ]
  },
  {
    slug: "sports-uniform-fabric-guide",
    type: "resource",
    bodyHash: "dd34c6cd567ec3ff6b0c66e6d01b6afd316e5627645fe90344af321dbc30d36b",
    faqHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    title: "Sports Uniform Fabric Guide for Teamwear Buyers",
    description: "Compare polyester mesh, interlock, bird eye, stretch and quick-dry fabrics for basketball, soccer, volleyball and training uniforms.",
    sections: [
      {
        title: "Choose the fabric by garment",
        content: "Start with the item and how it will be worn. For a basketball jersey, compare airflow and coverage. For a soccer shirt, check the crest and sponsor print on the knit. For volleyball and training pieces, check stretch and recovery through the full range of movement."
      },
      {
        title: "Compare swatches side by side",
        content: [
          "Mesh and bird eye. Hold the swatches against the same light background. Check the openings, opacity and how clearly a small printed logo reads.",
          "Interlock. Compare the surface and drape with the mesh option. Check a light color over the intended base layer and inspect the print at a seam.",
          "Stretch and quick-dry options. Ask for the fiber mix, weight per square meter and relevant test information. Record which fabric and finish each claim covers."
        ]
      },
      {
        title: "Run a sample comparison",
        content: "Give every swatch a reference code. Make a sheet with fabric name, construction, weight, color, print method, test evidence and sample notes. Compare the washed sample with an unwashed reference before choosing the material for a repeatable order."
      }
    ],
    faqs: [
      {
        question: "Does a higher GSM mean better quality?",
        answer: "GSM is the weight in grams per square meter. It says little on its own about airflow, stretch or print quality. Compare garments made with the proposed knit and finish."
      },
      {
        question: "Can a jersey and shorts use different fabrics?",
        answer: "Ask for each piece to be specified separately. Compare matching colors on both fabrics and review how the set moves and looks together."
      }
    ],
    links: [
      {
        label: "Review training wear",
        href: "/products/training-wear/"
      },
      {
        label: "Check basketball fabric weights",
        href: "/guides/custom-basketball-uniform-fabric-gsm/"
      }
    ]
  }
]

function fingerprint(text: string) {
  return createHash('sha256').update(text.replace(/\s+/g, '')).digest('hex')
}

export function applyBuyerGuide(article: CmsArticle | null): CmsArticle | null {
  if (!article?.bodyBlocks?.length) return article
  const guide = guides.find(item => item.slug === article.slug && item.type === article.articleType)
  if (!guide || article.excerpt !== article.title + ' — B2B teamwear manufacturing guide by POXIOL.') return article
  let copy = ''
  for (const block of article.bodyBlocks) {
    if (block._type !== 'block') return article
    copy += (block.children || []).map(child => child.text || '').join('')
  }
  if (fingerprint(copy) !== guide.bodyHash ||
      fingerprint(article.faqs.map(faq => faq.question + faq.answer).join('')) !== guide.faqHash) return article
  const {title, description, sections, links, faqs} = guide
  const updatedAt = '2026-12-13T00:00:00.000Z'
  if (article.updatedAt && Date.parse(article.updatedAt) > Date.parse(updatedAt)) return article
  return {
    ...article,
    updatedAt,
    excerpt: description,
    intro: description,
    eyebrow: guide.type === 'guide' ? 'Teamwear guide' : 'Buyer checklist',
    sections,
    bodyBlocks: undefined,
    body: sections.map(section => [section.title, section.content].flat().join('\n')).join('\n'),
    faqs,
    relatedArticles: [...links, ...article.relatedArticles.filter(link => !links.some(item => item.href === link.href))],
    seo: {...article.seo, title, description, ogTitle: title, ogDescription: description},
  }
}
