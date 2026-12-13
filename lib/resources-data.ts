import {samplingAnswer} from './cms/sample-policy.ts'

export type ResourcePageData = {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  sections: { title: string; content: string | string[] }[];
  ctaText: string;
};

export const resourcePages: ResourcePageData[] = [
  {
    slug: "custom-basketball-uniform-manufacturer-guide",
    metaTitle: "How to Choose a Custom Basketball Uniform Manufacturer | POXIOL",
    metaDescription: "A B2B sourcing guide for clubs, schools, academies, distributors and sportswear brands choosing a custom basketball uniform manufacturer. Learn about fabric, sublimation, sizing, samples, QC and bulk production.",
    h1: "How to Choose a Custom Basketball Uniform Manufacturer",
    intro: "Choosing a custom basketball uniform manufacturer is not only about finding a low price. B2B buyers need to check whether the supplier can support mockup design, sample confirmation, size planning, sublimation printing, bulk production, quality control and reliable delivery.",
    sections: [
      {
        title: "What a Basketball Uniform Manufacturer Should Provide",
        content: [
          "Front and back mockup support",
          "Youth and adult size options",
          "Custom player name and number placement",
          "Fabric recommendations for training or game use",
          "Sublimation printing or other craft options",
          "Sample confirmation before bulk production",
          "QC inspection before shipment",
          "Size-grouped packing for team distribution"
        ]
      },
      {
        title: "Key Product Types",
        content: [
          "Jersey only",
          "Jersey and shorts set",
          "Reversible basketball uniform",
          "Practice pinnies",
          "Youth team uniforms",
          "Adult club uniforms",
          "School team packages",
          "Private label basketball apparel"
        ]
      },
      {
        title: "Fabric Considerations",
        content: "Basketball uniforms need breathable and durable fabrics. The right fabric depends on whether the product is for training, tournament use, school programs, retail resale or premium teamwear. Common choices include polyester mesh, interlock fabric, bird eye fabric and stretch performance fabric."
      }
    ],
    ctaText: "Send your logo, colors, quantity and target deadline to get a free basketball uniform mockup from POXIOL."
  },
  {
    slug: "custom-soccer-kits-wholesale-guide",
    metaTitle: "Custom Soccer Kits Wholesale Guide for Clubs and Distributors | POXIOL",
    metaDescription: "Learn how to source custom soccer kits wholesale, including home and away kit design, sponsor placement, fabric options, sample confirmation, size breakdown, QC and bulk production.",
    h1: "Custom Soccer Kits Wholesale Guide for Clubs, Schools and Distributors",
    intro: "Custom soccer kits are often purchased by clubs, schools, academies, tournament organizers and sportswear distributors. A complete soccer kit program may include jerseys, shorts, socks, goalkeeper kits, training jerseys and home/away colorways.",
    sections: [
      {
        title: "What to Confirm Before Ordering",
        content: [
          "Club or team logo",
          "Sponsor graphic",
          "Home and away colors",
          "Product type",
          "Quantity",
          "Size breakdown",
          "Youth/adult ratio",
          "Delivery country",
          "Target delivery date",
          "Reference design or tech pack"
        ]
      },
      {
        title: "Fabric and Printing",
        content: "Soccer kits usually require lightweight and breathable fabric. Sublimation printing is commonly used for full custom graphics because it keeps the garment lightweight and supports complex color patterns. Other craft options may include heat transfer, embroidery and screen printing depending on the design and buyer requirements."
      },
      {
        title: "Sponsor Placement",
        content: "Sponsor placement should be reviewed carefully before production. Buyers should confirm front chest sponsor, sleeve sponsor, back sponsor, number visibility and logo size."
      }
    ],
    ctaText: "Send your club logo, colors, quantity and target deadline to get a free soccer kit mockup and factory quotation."
  },
  {
    slug: "teamwear-manufacturer-evaluation-checklist",
    metaTitle: "Teamwear Manufacturer Evaluation Checklist | POXIOL",
    metaDescription: "A B2B guide to choosing a teamwear manufacturer in China for custom sports uniforms, OEM/ODM production, private label packaging, sample confirmation, QC and global delivery.",
    h1: "Teamwear Manufacturer Evaluation Checklist",
    intro: "China is one of the major sourcing regions for custom sports uniforms and teamwear. However, not every supplier is suitable for B2B buyers who need stable quality, clear communication, sample confirmation and repeat production.",
    sections: [
      {
        title: "What B2B Buyers Should Check",
        content: [
          "Product Focus: Experience in your specific category.",
          "Mockup and Design Support: Clear visual preview before sampling.",
          "Sample Support: Confirm fabric and fit before bulk order.",
          "Manufacturing Process: Transparent workflow from mockup to shipping.",
          "QC System: Comprehensive checks for print, stitching and sizing.",
          "Packaging and Export Support: Professional B2B packing standards.",
          "OEM / ODM Capability: Support for private label and brand development."
        ]
      }
    ],
    ctaText: "Send your sport category, logo, quantity and target deadline to start your custom teamwear project with POXIOL."
  },
  {
    slug: "custom-teamwear-moq-production-time",
    metaTitle: "Custom Teamwear MOQ and Production Time Guide | POXIOL",
    metaDescription: "Learn how MOQ, sample time and bulk production time work for custom teamwear, including basketball uniforms, soccer kits, OEM sportswear and private label teamwear orders.",
    h1: "Custom Teamwear MOQ and Production Time Guide",
    intro: "MOQ and production time are two of the most common questions in custom teamwear sourcing. The answer depends on product type, fabric, printing method, quantity, size breakdown, customization details and factory schedule.",
    sections: [
      {
        title: "Sample Requests and Bulk Minimums",
        content: samplingAnswer
      },
      {
        title: "Factors That Affect MOQ",
        content: [
          "Product type and complexity",
          "Fabric availability and customization",
          "Printing method and color count",
          "Custom label and packaging requirements",
          "Order quantity and seasonal schedule"
        ]
      },
      {
        title: "Sample and Production Timeline",
        content: "Sample availability and timing are confirmed after the design, materials and project requirements are reviewed. Production scheduling depends on quantity, customization, size breakdown and approvals, and is confirmed before the order proceeds."
      }
    ],
    ctaText: "Send your order details to get a realistic production plan and factory quotation."
  },
  {
    slug: "private-label-teamwear-launch-checklist",
    metaTitle: "Private Label Teamwear Manufacturing | OEM/ODM Process",
    metaDescription: "How private label teamwear is produced: OEM/ODM workflow, custom labels and hangtags, packaging, sample approval and repeat order planning.",
    h1: "Private Label Teamwear Manufacturing for Sportswear Brands and Distributors",
    intro: "Private label teamwear allows sportswear brands, distributors and custom uniform retailers to sell custom sports uniforms under their own brand identity. This requires more than basic production. Buyers need support for label, packaging, fit, fabric, product development and repeat orders.",
    sections: [
      {
        title: "What Private Label Buyers Usually Need",
        content: [
          "Custom neck labels and woven labels",
          "Branded hangtags and stickers",
          "Custom polybags and shipping marks",
          "Product collection development",
          "Fabric and fit adjustment",
          "Reorder management"
        ]
      },
      {
        title: "OEM vs ODM",
        content: "OEM means the buyer provides design or specification and the manufacturer produces according to the requirement. ODM means the manufacturer helps develop product direction, design structure, fabric options and sample direction based on the buyer's market needs. POXIOL can support both OEM and ODM teamwear projects."
      }
    ],
    ctaText: "Contact POXIOL to develop your private label teamwear collection."
  },
  {
    slug: "sports-uniform-fabric-guide",
    metaTitle: "Sports Uniform Fabric Guide: Mesh, Interlock & GSM",
    metaDescription: "B2B guide to uniform fabrics for basketball, soccer and training wear: polyester mesh, interlock, bird-eye and quick-dry options, with GSM guidance.",
    h1: "Sports Uniform Fabric Guide for Custom Teamwear Buyers",
    intro: "Fabric selection is one of the most important decisions in custom teamwear manufacturing. The right fabric affects comfort, durability, print result, price and buyer satisfaction.",
    sections: [
      {
        title: "Common Sports Uniform Fabrics",
        content: [
          "Polyester Mesh: Breathable and lightweight for basketball.",
          "Interlock Fabric: Smooth surface for high print clarity.",
          "Bird Eye Fabric: Ideal for quick-dry performance sportswear.",
          "Stretch Fabric: Improved movement for volleyball and training.",
          "Quick-Dry Performance: Sweat-management for soccer and running."
        ]
      },
      {
        title: "Why Fabric Samples Matter",
        content: "A sample helps buyers check fabric hand feel, thickness, stretch, print effect and comfort before bulk production. POXIOL can recommend fabric options based on sport category, target market, product type, budget and customization requirements."
      }
    ],
    ctaText: "Send your product category and target market to get fabric recommendations for your custom teamwear project."
  }
];

export function getResourceBySlug(slug: string) {
  return resourcePages.find((p) => p.slug === slug);
}
