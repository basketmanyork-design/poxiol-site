import 'server-only'

import {sportsPages, type SportsPageData} from '@/lib/sports-pages'
import {sportsCategories, uspCards, homeFaqs, homeTrustSections} from '@/lib/home-data'
import {
  APPROVED_CTA_LABELS,
  BUYER_DECISION_FAQS,
  BUYER_DECISION_HERO_DESCRIPTION,
  BUYER_DECISION_HERO_HEADING,
  normalizeBuyerFacingClaim,
  normalizeBuyerFacingFaq,
  normalizeBuyerFacingQuestion,
  normalizeCtaLabel,
} from '@/lib/buyer-decision'
import {
  legacyArticles,
  legacyFaqGroups,
  legacyPages,
  legacyProductCategories,
  legacyProducts,
  legacyProjects,
  legacySiteChrome,
} from '@/lib/cms/legacy'
import type {
  CmsArticle,
  CmsCta,
  CmsFaqGroup,
  CmsFaqItem,
  CmsHomeContent,
  CmsHomeCategory,
  CmsImage,
  CmsLink,
  CmsPage,
  CmsPageSection,
  CmsPageSectionType,
  CmsProductionMediaSet,
  CmsVerifiedMediaAsset,
  CmsProduct,
  CmsProductCategory,
  CmsProject,
  CmsSeo,
  CmsSiteChrome,
  CmsSocialLink,
} from '@/lib/cms/types'
import type {CmsPortableTextNode} from '@/lib/cms/portableText'
import {projectPlanningSeo, resolveProjectSeoForEvidence} from '@/lib/project-planning-seo'
import {schoolScenarioSlug} from '@/lib/case-studies'
import {reviewBuyerFaq, reviewMoqGuide} from '@/lib/cms/sample-policy'
import {contentSource, sanityQuery} from './client'
import {isDocumentVisible} from '@/lib/cms/visibility'
import {getCmsListMode, mergeCmsList, resolveSingle, type CmsListMode, type SourceState} from '@/lib/cms/listMode'
import {resolveProductsForCategoryVisibility} from '@/lib/cms/category-visibility'
import {resolveContent} from './fallback'
import {getWeek3GuideBySlug, week3Guides} from '@/lib/week3-guides'
import {cardImageUrl, getImageUrl, heroImageUrl} from './image'
import {
  articleBySlugQuery,
  articlesQuery,
  caseStudiesQuery,
  caseStudyBySlugQuery,
  faqItemsQuery,
  footerQuery,
  navigationQuery,
  procurementStandardsQuery,
  productBySlugQuery,
  productCategoriesQuery,
  productCategoryBySlugQuery,
  productsByCategoryQuery,
  productsQuery,
  sitePageByKeyQuery,
  siteSettingsQuery,
} from './queries'

type PortableTextChild = {text?: string}
type PortableTextBlock = {style?: string; children?: PortableTextChild[]}
type SanityImage = {asset?: {_ref?: string}; altText?: string; url?: string}
type SanityVerifiedMediaAsset = {
  mediaType?: 'image' | 'video'
  stage?: string
  image?: SanityImage
  video?: {url?: string}
  posterImage?: SanityImage
  url?: string
  altText?: string
  caption?: string
  verified?: boolean
  verificationStatus?: 'VERIFIED_POXIOL' | 'VERIFIED_BUYER_AUTHORIZED' | 'PRODUCT_ONLY_VERIFIED' | 'REQUIRES_HUMAN_REVIEW' | 'REJECTED'
  publicUseApproved?: boolean
  source?: string
  photographerOrOwner?: string
  productRelationship?: string
  peopleVisible?: boolean
  peopleAuthorization?: string
  thirdPartyLogoVisible?: boolean
  thirdPartyLogoAuthorization?: string
  customerArtworkVisible?: boolean
  customerArtworkAuthorization?: string
  buyerAuthorization?: string
  privateInformationVisible?: boolean
  intendedCategory?: string
  verificationNote?: string
  verifiedAt?: string
  verifiedBy?: string
}
type SanityProductionMediaSet = {
  fabricInspection?: SanityVerifiedMediaAsset
  printing?: SanityVerifiedMediaAsset
  cutting?: SanityVerifiedMediaAsset
  sewing?: SanityVerifiedMediaAsset
  qc?: SanityVerifiedMediaAsset
  packing?: SanityVerifiedMediaAsset
  factoryOverviewVideo?: SanityVerifiedMediaAsset
  productionWorkflowVideo?: SanityVerifiedMediaAsset
  qualityInspectionVideo?: SanityVerifiedMediaAsset
}
type Seo = {seoTitle?: string; metaDescription?: string; canonicalUrl?: string; ogImage?: SanityImage; indexStatus?: string}
type SanityCta = {label?: string; url?: string; href?: string}
type SanityLink = {label?: string; externalUrl?: string; url?: string; href?: string; openInNewWindow?: boolean}

type SanitySiteSettings = {
  brandName?: string
  logo?: SanityImage
  siteUrl?: string
  contactInfo?: {
    publicEmail?: string
    salesEmail?: string
    whatsappNumber?: string
    whatsappMessage?: string
    alibabaStoreUrl?: string
    companyAddress?: string
  }
  footer?: {copyright?: string; address?: string}
  socialLinks?: {
    facebook?: string
    instagram?: string
    linkedin?: string
    youtube?: string
    reddit?: string
    tiktok?: string
    x?: string
  }
  globalSeo?: Seo
}

type SanityNav = {headerNavigation?: SanityLink[]}
type SanityFooter = {footerColumns?: Array<{title?: string; links?: SanityLink[]}>; copyright?: string}

type SanityProcurementStandards = {
  defaultMOQ?: string
  sampleMOQ?: string
  sampleTime?: string
  sampleProductionTime?: string
  bulkProductionTime?: string
  bulkProductionNote?: string
  mockupTime?: string
  shippingNotes?: string
  qualityPromise?: string
  qcStandard?: string
  sizeTolerance?: string
  mixedSizes?: string
}

const HOMEPAGE_PRODUCTION_TIME_QUESTION = 'What is the standard production time for team orders?'
const HOMEPAGE_PRODUCTION_TIME_ANSWER = 'Sample and bulk production timing are confirmed for each project after the product specification, quantity, customization and current production schedule are reviewed.'
const STANDARD_SAMPLE_MOQ = 'Sample plan: Confirmed during project consultation.'
const STANDARD_SAMPLE_PRODUCTION = 'Sample timing: Confirmed during project consultation.'
const STANDARD_BULK_PRODUCTION = 'Bulk production timing: Confirmed according to quantity, customization and the current production schedule.'
const STANDARD_BULK_NOTE = 'Large, complex or peak-season projects require a confirmed production schedule.'
const STANDARD_QC = 'Quality control: Inspection before shipment.'
const STANDARD_SIZE_TOLERANCE = 'Size tolerance: +/-2 cm.'
const STANDARD_MIXED_SIZES = 'Mixed adult and youth sizes are supported.'

type SanityPageSection = {
  sectionType?: CmsPageSectionType
  enabled?: boolean
  displayOrder?: number
  eyebrow?: string
  title?: string
  body?: PortableTextBlock[] | string
  image?: SanityImage
  productionMedia?: SanityProductionMediaSet
  facts?: string[]
  stats?: Array<{value?: string; label?: string}>
  steps?: Array<{title?: string; description?: string}>
  specifications?: Array<{label?: string; value?: string}>
  gallery?: SanityImage[]
  faqs?: Array<{question?: string; answer?: string}>
  cta?: SanityCta
}

type SanityHomepageUspCard = {metric?: string; title?: string; description?: string; displayOrder?: number}
type SanityHomepageSectionHeadings = {
  sourcingEyebrow?: string
  sourcingTitle?: string
  sourcingSubtitle?: string
  uspEyebrow?: string
  uspTitle?: string
  uspSubtitle?: string
  matrixEyebrow?: string
  matrixTitle?: string
  faqEyebrow?: string
  faqTitle?: string
}
type SanityInquirySupport = {title?: string; description?: string}

type SanityPage = {
  pageKey?: string
  internalName?: string
  slug?: string
  heroEyebrow?: string
  heroHeading?: string
  heroSubheading?: string
  heroImage?: SanityImage
  productionMedia?: SanityProductionMediaSet
  heroCTA?: SanityCta
  heroSecondaryCTA?: SanityCta
  contentSections?: SanityPageSection[]
  homepageUspCards?: SanityHomepageUspCard[]
  homepageSectionHeadings?: SanityHomepageSectionHeadings
  inquirySupport?: SanityInquirySupport
  bottomCTA?: SanityCta
  seo?: Seo
  publishStatus?: string
}

type SanityCategory = {
  categoryName?: string
  shortName?: string
  slug?: string
  heroTitle?: string
  heroDescription?: string
  introduction?: string
  heroImage?: SanityImage
  heroProofPoints?: string[]
  buyerTypes?: string[]
  targetMarkets?: string[]
  productTypes?: string[]
  keyFeatures?: string[]
  coreBenefits?: string[]
  decisionSections?: SanityPageSection[]
  relatedFaqs?: SanityFaq[]
  relatedCaseStudies?: RelatedDoc[]
  relatedGuides?: RelatedDoc[]
  primaryCta?: SanityCta
  secondaryCta?: SanityCta
  bottomCta?: SanityCta
  navigationVisibility?: boolean
  homepageVisibility?: boolean
  showOnHomepage?: boolean
  activeStatus?: boolean | 'inactive'
  displayOrder?: number
  publishStatus?: string
  seo?: Seo
}

type SanityProduct = {
  productName?: string
  slug?: string
  categorySlug?: string
  categoryTitle?: string
  shortDescription?: string
  fullDescription?: string
  primaryImage?: SanityImage
  detailImages?: SanityImage[]
  productionImages?: SanityImage[]
  qcImages?: SanityImage[]
  packagingImages?: SanityImage[]
  fabricOptions?: string[]
  customizationOptions?: string[]
  procurementOverride?: {overriddenMOQ?: string; overriddenSampleTime?: string; overrideReason?: string}
  relatedFaqs?: SanityFaq[]
  featured?: boolean
  displayOrder?: number
  publishStatus?: string
  seo?: Seo
}

type SanityCaseStudy = {
  projectTitle?: string
  title?: string
  caseType?: string
  realOrExample?: 'real' | 'anonymized' | 'example'
  slug?: string
  country?: string
  countryOrRegion?: string
  buyerType?: string
  region?: string
  quantityDisplay?: string
  projectTimeline?: string
  product?: string
  productType?: string
  heroImage?: SanityImage
  images?: SanityImage[]
  projectBackground?: string
  challenge?: string
  requirements?: string[]
  overview?: string
  qualityControl?: string
  qcProcess?: string
  packingDelivery?: string
  packaging?: string
  solution?: string
  materials?: string
  customization?: string
  sampleProcess?: string
  production?: string
  delivery?: string
  result?: string
  testimonial?: string
  evidenceStatus?: string
  buyerAuthorizationStatus?: 'publicApproved' | 'internalOnly' | 'notApproved' | 'unknown'
  approvedImageStatus?: 'approved' | 'pending' | 'notAvailable'
  evidenceNote?: string
  verifiedProcess?: string[]
  verifiableResultStatement?: string
  displayOrder?: number
  publishStatus?: string
  seo?: Seo
}

type SanityFaq = {
  question?: string
  answer?: PortableTextBlock[] | string
  shortAnswer?: string
  fullAnswer?: PortableTextBlock[] | string
  category?: unknown
  sports?: string[]
  products?: RelatedDoc[]
  productCategories?: RelatedDoc[]
  pages?: RelatedDoc[]
  guides?: RelatedDoc[]
  active?: boolean
  displayOrder?: number
  publishStatus?: string
}

function faqCategoryName(value: unknown): string {
  return typeof value === 'string' && value.trim()
    ? value.trim()
    : 'General'
}

function mapFaqItem(faq: SanityFaq): CmsFaqItem | null {
  if (!faq.question || faq.active === false || !isDocumentVisible(faq.publishStatus, contentSource)) return null
  const answer = textFromPortable(faq.fullAnswer) || faq.shortAnswer || textFromPortable(faq.answer)
  if (!answer) return null
  return normalizeFaqPair(faq.question, answer)
}

function normalizedToken(value?: string) {
  return (value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
}

function relatedSlugSet(docs?: RelatedDoc[]) {
  return new Set((docs || []).map((doc) => doc.slug).filter(Boolean) as string[])
}

function faqMatchesCategory(faq: SanityFaq, categorySlug: string, categoryTitle?: string) {
  const explicitCategorySlugs = relatedSlugSet(faq.productCategories)
  if (explicitCategorySlugs.has(categorySlug)) return true
  const categoryToken = normalizedToken(categorySlug)
  const titleToken = normalizedToken(categoryTitle)
  if ((faq.sports || []).some((sport) => normalizedToken(sport) === categoryToken || normalizedToken(sport) === titleToken)) return true
  const categoryName = normalizedToken(faqCategoryName(faq.category))
  return categoryName === categoryToken || (!!titleToken && categoryName === titleToken)
}

function faqMatchesProduct(faq: SanityFaq, productSlug: string, categorySlug?: string) {
  const productSlugs = relatedSlugSet(faq.products)
  if (productSlugs.has(productSlug)) return true
  return categorySlug ? faqMatchesCategory(faq, categorySlug) : false
}
type RelatedDoc = {title?: string; productName?: string; categoryName?: string; projectTitle?: string; slug?: string; articleType?: string}

type SanityArticle = {
  title?: string
  slug?: string
  summary?: string
  excerpt?: string
  articleType?: string
  featuredImage?: SanityImage
  heroImage?: SanityImage
  body?: CmsPortableTextNode[] | string
  sections?: Array<{title?: string; content?: string | string[]}>
  authorName?: string
  reviewedByName?: string
  methodology?: string
  references?: string[]
  publishedAt?: string
  updatedAt?: string
  relatedProducts?: RelatedDoc[]
  relatedCategories?: RelatedDoc[]
  relatedCaseStudies?: RelatedDoc[]
  relatedArticles?: RelatedDoc[]
  relatedFaqs?: SanityFaq[]
  cta?: SanityCta
  displayOrder?: number
  publishStatus?: string
  seo?: Seo
}


function textFromPortable(value: Array<PortableTextBlock | CmsPortableTextNode> | string | undefined): string {
  if (!value) return ''
  if (typeof value === 'string') return value
  return value
    .map((block) => 'children' in block ? block.children?.map((child) => child.text || '').join('') || '' : '')
    .filter(Boolean)
    .join('\n')
}

function cleanSiteUrl(url?: string) {
  return (url || legacySiteChrome.siteUrl).replace(/\/+$/, '')
}

function imageFrom(source: SanityImage | undefined, fallback: CmsImage, size: 'hero' | 'card' = 'card'): CmsImage {
  // Prefer direct URL from GROQ asset->url dereference (cdn.sanity.io)
  const directUrl = source?.url || null
  // Fall back to regex-built URL from asset._ref
  const builtUrl = size === 'hero' ? heroImageUrl(source) : cardImageUrl(source)
  const resolvedUrl = directUrl || builtUrl
  return {
    url: resolvedUrl || fallback.url,
    alt: source?.altText || fallback.alt,
  }
}

function optionalImage(source: SanityImage | undefined, fallback?: CmsImage, size: 'hero' | 'card' = 'card'): CmsImage | undefined {
  if (!source && !fallback) return undefined
  const image = imageFrom(source, fallback || {url: '', alt: ''}, size)
  return image.url ? image : undefined
}

function queryState<T>(response: {ok: true; result: T | null} | {ok: false}): SourceState {
  return response.ok ? 'ok' : 'failed'
}

function sortByDisplayOrder<T extends {displayOrder?: number}>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.displayOrder ?? 9999) - (b.displayOrder ?? 9999))
}
function normalizePublicContactText(text: string): string {
  return text
    .replace(/york@basketman\.cn/gi, 'the POXIOL public email')
    .replace(/sales@poxiol\.com/gi, 'the POXIOL sales email')
}

function normalizeFaqAnswer(answer: string): string {
  return normalizeBuyerFacingClaim(answer)
    .replace(/sample production can usually be arranged in 2\s*[-–]\s*3\s*days after mockup confirmation/gi, 'sample timing is confirmed during project consultation')
    .replace(/Sample Production:\s*2\s*[-–]\s*3\s*Days After Mockup Confirmation/gi, 'Sample timing is confirmed during project consultation')
    .replace(/2\s*[-–]\s*3\s*Days After Mockup Confirmation/gi, 'a project-specific sample schedule')
    .replace(/\s*If a supplier takes more than 7\s*[-–]\s*10 days for a sample, they may be sub-?contracting the work to another facility\.?/gi, ' Timing depends on the approved design, confirmed materials and production schedule.')
}

function normalizeFaqPair(question: string, answer: string): CmsFaqItem {
  const pair = normalizeBuyerFacingFaq(question, answer)
  return {question: pair.question, answer: normalizeFaqAnswer(pair.answer)}
}


function imageListFrom(sources: SanityImage[] | undefined, fallbacks: CmsImage[] = []): CmsImage[] {
  return (sources || [])
    .map((image, index) => optionalImage(image, fallbacks[index], 'card'))
    .filter(Boolean) as CmsImage[]
}

function mapCategory(category: SanityCategory, fallback: CmsProductCategory | undefined, index = 0): CmsProductCategory | null {
  if (!category.slug || !category.categoryName) return null
  return {
    slug: category.slug,
    title: category.categoryName,
    shortName: category.shortName,
    description: category.heroDescription || category.introduction || fallback?.description || category.categoryName,
    image: imageFrom(category.heroImage, fallback?.image || {url: '/images/poxiol-v62/products_teamwear_matrix.png', alt: category.categoryName}, 'card'),
    buyerTypes: category.buyerTypes?.length ? category.buyerTypes : fallback?.buyerTypes,
    targetMarkets: category.targetMarkets?.length ? category.targetMarkets : fallback?.targetMarkets,
    productTypes: category.productTypes?.length ? category.productTypes : fallback?.productTypes,
    coreBenefits: category.coreBenefits?.length ? category.coreBenefits : fallback?.coreBenefits,
    relatedFaqs: category.relatedFaqs?.map(mapFaqItem).filter(Boolean) as CmsFaqItem[] || fallback?.relatedFaqs || [],
    relatedCaseStudies: mapRelated(category.relatedCaseStudies, '/projects/').length ? mapRelated(category.relatedCaseStudies, '/projects/') : fallback?.relatedCaseStudies,
    relatedGuides: mapArticleRelated(category.relatedGuides).length ? mapArticleRelated(category.relatedGuides) : fallback?.relatedGuides,
    navigationVisibility: category.navigationVisibility ?? fallback?.navigationVisibility,
    homepageVisibility: category.homepageVisibility ?? category.showOnHomepage ?? fallback?.homepageVisibility,
    seo: seoFrom(category.seo, fallback?.seo || {title: category.categoryName + ' | POXIOL', description: category.heroDescription || category.introduction || category.categoryName}),
    displayOrder: category.displayOrder ?? fallback?.displayOrder ?? index,
    active: category.activeStatus !== false && category.activeStatus !== 'inactive',
  }
}

function mapProject(project: SanityCaseStudy, fallback: CmsProject | undefined, index = 0): CmsProject | null {
  if (!project.slug || !(project.projectTitle || project.title)) return null
  const title = project.projectTitle || project.title || fallback?.title || 'POXIOL Project'
  const evidenceVerified = project.evidenceStatus === 'verified' && project.buyerAuthorizationStatus === 'publicApproved'
  // This published example mixes two countries and has no buyer evidence.
  // Both detail and list resolution pass through here after visibility checks.
  if (project.slug === schoolScenarioSlug && fallback && !evidenceVerified) {
    return {
      ...fallback,
      realOrExample: 'example',
      seo: {...fallback.seo, noIndex: seoFrom(project.seo, fallback.seo).noIndex},
      displayOrder: project.displayOrder ?? fallback.displayOrder,
    }
  }
  const imageApproved = evidenceVerified && project.approvedImageStatus === 'approved'
  const resolvedSeo = seoFrom(project.seo, fallback?.seo || projectPlanningSeo(project.slug))
  return {
    slug: project.slug,
    title,
    country: project.country || project.countryOrRegion || fallback?.country || '',
    product: project.product || project.productType || fallback?.product || '',
    caseType: project.caseType || fallback?.caseType,
    realOrExample: evidenceVerified ? (project.realOrExample === 'anonymized' ? 'anonymized' : 'real') : 'example',
    buyerType: project.buyerType || fallback?.buyerType,
    region: project.region || fallback?.region,
    quantityDisplay: project.quantityDisplay || fallback?.quantityDisplay,
    projectTimeline: project.projectTimeline || fallback?.projectTimeline,
    image: imageApproved ? optionalImage(project.heroImage, undefined, 'card') : undefined,
    qualityControl: project.qualityControl || project.qcProcess || fallback?.qualityControl || '',
    packaging: project.packingDelivery || project.packaging || fallback?.packaging || '',
    solution: project.solution || fallback?.solution || '',
    overview: project.overview || project.projectBackground || fallback?.overview || '',
    challenge: project.challenge || fallback?.challenge,
    requirements: project.requirements?.length ? project.requirements : fallback?.requirements,
    materials: project.materials || fallback?.materials,
    customization: project.customization || fallback?.customization,
    sampleProcess: project.sampleProcess || fallback?.sampleProcess,
    production: project.production || fallback?.production,
    delivery: project.delivery || fallback?.delivery,
    result: evidenceVerified ? project.verifiableResultStatement : undefined,
    testimonial: evidenceVerified ? project.testimonial : undefined,
    evidenceStatus: evidenceVerified ? 'verified' : (project.evidenceStatus || 'example'),
    buyerAuthorizationStatus: project.buyerAuthorizationStatus || 'unknown',
    approvedImageStatus: project.approvedImageStatus || 'pending',
    evidenceNote: project.evidenceNote,
    verifiedProcess: evidenceVerified ? project.verifiedProcess : undefined,
    verifiableResultStatement: evidenceVerified ? project.verifiableResultStatement : undefined,
    seo: resolveProjectSeoForEvidence({slug: project.slug, evidenceVerified, resolvedSeo}),
    displayOrder: project.displayOrder ?? fallback?.displayOrder ?? index,
  }
}

function mapProduct(product: SanityProduct, fallback: CmsProduct | undefined, index = 0): CmsProduct | null {
  if (!product.slug || !product.productName) return null
  const primaryImage = optionalImage(product.primaryImage, fallback?.image, 'hero')
  const fallbackDetailImages = fallback?.detailImages?.length ? fallback.detailImages : fallback?.image ? [fallback.image] : []
  return {
    slug: product.slug,
    title: product.productName,
    categorySlug: product.categorySlug || fallback?.categorySlug,
    categoryTitle: product.categoryTitle || fallback?.categoryTitle,
    description: normalizeBuyerFacingClaim(product.shortDescription || fallback?.description || product.fullDescription || product.productName),
    fullDescription: normalizeBuyerFacingClaim(product.fullDescription || fallback?.fullDescription || product.shortDescription || fallback?.description || ''),
    image: primaryImage,
    detailImages: imageListFrom(product.detailImages, fallbackDetailImages),
    productionImages: imageListFrom(product.productionImages, fallback?.productionImages),
    qcImages: imageListFrom(product.qcImages, fallback?.qcImages),
    packagingImages: imageListFrom(product.packagingImages, fallback?.packagingImages),
    fabricOptions: (product.fabricOptions?.length ? product.fabricOptions : fallback?.fabricOptions || []).map(normalizeBuyerFacingClaim),
    customizationOptions: (product.customizationOptions?.length ? product.customizationOptions : fallback?.customizationOptions || []).map(normalizeBuyerFacingClaim),
    procurementOverride: product.procurementOverride
      ? {
          moq: normalizeBuyerFacingClaim(product.procurementOverride.overriddenMOQ || fallback?.procurementOverride?.moq || ''),
          sampleTime: normalizeBuyerFacingClaim(product.procurementOverride.overriddenSampleTime || fallback?.procurementOverride?.sampleTime || ''),
          reason: normalizeBuyerFacingClaim(product.procurementOverride.overrideReason || fallback?.procurementOverride?.reason || ''),
        }
      : fallback?.procurementOverride
        ? {
            moq: normalizeBuyerFacingClaim(fallback.procurementOverride.moq || ''),
            sampleTime: normalizeBuyerFacingClaim(fallback.procurementOverride.sampleTime || ''),
            reason: normalizeBuyerFacingClaim(fallback.procurementOverride.reason || ''),
          }
        : undefined,
    relatedFaqs: product.relatedFaqs?.length ? product.relatedFaqs.map(mapFaqItem).filter(Boolean) as CmsFaqItem[] : fallback?.relatedFaqs || [],
    featured: product.featured ?? fallback?.featured ?? false,
    seo: seoFrom(product.seo, fallback?.seo || {title: `${product.productName} | POXIOL`, description: product.shortDescription || product.fullDescription || product.productName}),
    displayOrder: product.displayOrder ?? fallback?.displayOrder ?? index,
    active: true,
  }
}
function seoFrom(seo: Seo | undefined, fallback: CmsSeo): CmsSeo {
  return {
    title: seo?.seoTitle || fallback.title,
    description: normalizeBuyerFacingClaim(seo?.metaDescription || fallback.description),
    canonicalUrl: seo?.canonicalUrl || fallback.canonicalUrl,
    ogImage: optionalImage(seo?.ogImage, fallback.ogImage),
    noIndex: seo?.indexStatus ? seo.indexStatus === 'noindex' : fallback.noIndex,
  }
}

function mapCta(cta: SanityCta | undefined, fallback?: CmsCta): CmsCta | undefined {
  const href = cta?.url || cta?.href || fallback?.href
  const label = cta?.label || fallback?.label
  return href && label ? {label: normalizeCtaLabel(label, href), href} : fallback
}

function mapLink(link: SanityLink | undefined): CmsLink | null {
  const href = link?.externalUrl || link?.url || link?.href
  if (!link?.label || !href) return null
  return {label: link.label, href, openInNewWindow: link.openInNewWindow}
}

const exportedCategorySlugs = new Set(sportsPages.map((page) => page.slug.replace(/^products\//, '')))

function categorySlugFromNavigationHref(href: string): string | null {
  const path = href.split(/[?#]/, 1)[0]
  return path.match(/^\/products\/([^/]+)\/?$/)?.[1] || null
}

function filterCategoryNavigationLinks(links: CmsLink[], resolution: ProductCategoriesResolution): CmsLink[] {
  if (!resolution.visibilityResolved) return links
  const visibleNavigationSlugs = new Set(
    resolution.categories
      .filter((category) => category.navigationVisibility !== false)
      .map((category) => category.slug),
  )
  return links.filter((link) => {
    const slug = categorySlugFromNavigationHref(link.href)
    if (!slug || !resolution.knownCategorySlugs.has(slug)) return true
    return visibleNavigationSlugs.has(slug)
  })
}

function mapRelated(docs: RelatedDoc[] | undefined, basePath: string): CmsLink[] {
  return (docs || [])
    .map((doc) => {
      if (basePath === '/projects/' && doc.slug === schoolScenarioSlug) {
        return {label: 'School Multi-Sport Planning Scenario', href: `/projects/${doc.slug}/`}
      }
      const title = doc.projectTitle || doc.title || doc.productName || doc.categoryName
      return title && doc.slug ? {label: title, href: `${basePath}${doc.slug}/`} : null
    })
    .filter(Boolean) as CmsLink[]
}

function mapArticleRelated(docs: RelatedDoc[] | undefined): CmsLink[] {
  return (docs || [])
    .map((doc) => {
      if (!doc.title || !doc.slug) return null
      const base = doc.articleType === 'resource' ? '/resources/' : doc.articleType === 'blog' ? '/blog/' : '/guides/'
      return {label: doc.title, href: `${base}${doc.slug}/`}
    })
    .filter(Boolean) as CmsLink[]
}

function canPublishCmsProductionMedia(asset?: SanityVerifiedMediaAsset): asset is SanityVerifiedMediaAsset & {
  verificationStatus: 'VERIFIED_POXIOL' | 'VERIFIED_BUYER_AUTHORIZED' | 'PRODUCT_ONLY_VERIFIED'
  publicUseApproved: true
  source: string
  photographerOrOwner: string
  productRelationship: string
  verificationNote: string
  verifiedAt: string
  verifiedBy: string
} {
  if (!asset || asset.verified !== true || asset.publicUseApproved !== true) return false
  if (!['VERIFIED_POXIOL', 'VERIFIED_BUYER_AUTHORIZED', 'PRODUCT_ONLY_VERIFIED'].includes(asset.verificationStatus || '')) return false
  if (!asset.source?.trim() || !asset.photographerOrOwner?.trim() || !asset.productRelationship?.trim()) return false
  if (!asset.verificationNote?.trim() || !asset.verifiedAt?.trim() || !asset.verifiedBy?.trim()) return false
  if (asset.privateInformationVisible === true) return false
  if (asset.peopleVisible && asset.peopleAuthorization !== 'APPROVED') return false
  if (asset.thirdPartyLogoVisible && asset.thirdPartyLogoAuthorization !== 'APPROVED') return false
  if (asset.customerArtworkVisible && asset.customerArtworkAuthorization !== 'APPROVED') return false
  if (asset.verificationStatus === 'VERIFIED_BUYER_AUTHORIZED' && asset.buyerAuthorization !== 'APPROVED') return false
  return true
}

function mapVerifiedProductionMedia(asset?: SanityVerifiedMediaAsset): CmsVerifiedMediaAsset | undefined {
  const kind = asset?.mediaType
  const url = asset?.url || (kind === 'video' ? asset?.video?.url : asset?.image?.url)
  const poster = asset?.posterImage?.url
  const alt = asset?.altText || asset?.image?.altText
  if (!canPublishCmsProductionMedia(asset) || !kind || !asset.stage || !url) return undefined
  if (kind === 'image' && !alt) return undefined
  if (kind === 'video' && !poster) return undefined
  return {
    kind, stage: asset.stage, url, poster, alt, caption: asset.caption, verified: true,
    verificationStatus: asset.verificationStatus, publicUseApproved: true, source: asset.source,
    photographerOrOwner: asset.photographerOrOwner, productRelationship: asset.productRelationship,
    peopleVisible: Boolean(asset.peopleVisible), peopleAuthorization: asset.peopleAuthorization,
    thirdPartyLogoVisible: Boolean(asset.thirdPartyLogoVisible), thirdPartyLogoAuthorization: asset.thirdPartyLogoAuthorization,
    customerArtworkVisible: Boolean(asset.customerArtworkVisible), customerArtworkAuthorization: asset.customerArtworkAuthorization,
    buyerAuthorization: asset.buyerAuthorization, privateInformationVisible: false, intendedCategory: asset.intendedCategory,
    verificationNote: asset.verificationNote, verifiedAt: asset.verifiedAt, verifiedBy: asset.verifiedBy,
  }
}

function mapProductionMediaSet(media?: SanityProductionMediaSet): CmsProductionMediaSet | undefined {
  if (!media) return undefined
  const mapped: CmsProductionMediaSet = {
    fabricInspection: mapVerifiedProductionMedia(media.fabricInspection),
    printing: mapVerifiedProductionMedia(media.printing),
    cutting: mapVerifiedProductionMedia(media.cutting),
    sewing: mapVerifiedProductionMedia(media.sewing),
    qc: mapVerifiedProductionMedia(media.qc),
    packing: mapVerifiedProductionMedia(media.packing),
    factoryOverviewVideo: mapVerifiedProductionMedia(media.factoryOverviewVideo),
    productionWorkflowVideo: mapVerifiedProductionMedia(media.productionWorkflowVideo),
    qualityInspectionVideo: mapVerifiedProductionMedia(media.qualityInspectionVideo),
  }
  return Object.values(mapped).some(Boolean) ? mapped : undefined
}

function mapPageSections(sections: SanityPageSection[] | undefined, fallback: CmsPageSection[]): CmsPageSection[] {
  const mapped = (sections || [])
    .filter((section) => section.title || section.body || section.image || section.facts?.length)
    .map((section, index) => {
      const fb = fallback[index]
      return {
        type: section.sectionType || fb?.type,
        eyebrow: section.eyebrow ? normalizeBuyerFacingClaim(section.eyebrow) : fb?.eyebrow,
        title: normalizeBuyerFacingClaim(section.title || fb?.title || 'Page section'),
        body: normalizeBuyerFacingClaim(normalizePublicContactText(textFromPortable(section.body) || fb?.body || '')),
        image: optionalImage(section.image, fb?.image, 'card'),
        productionMedia: mapProductionMediaSet(section.productionMedia) || fb?.productionMedia,
        facts: section.facts?.length ? section.facts.map(normalizeBuyerFacingClaim) : fb?.facts || [],
        stats: section.stats?.length ? section.stats.filter((item) => item.value && item.label).map((item) => ({value: normalizeBuyerFacingClaim(item.value || ''), label: normalizeBuyerFacingClaim(item.label || '')})) : fb?.stats || [],
        steps: section.steps?.length ? section.steps.filter((item) => item.title && item.description).map((item) => ({title: normalizeBuyerFacingClaim(item.title || ''), description: normalizeBuyerFacingClaim(item.description || '')})) : fb?.steps || [],
        specifications: section.specifications?.length ? section.specifications.filter((item) => item.label && item.value).map((item) => ({label: normalizeBuyerFacingClaim(item.label || ''), value: normalizeBuyerFacingClaim(item.value || '')})) : fb?.specifications || [],
        gallery: section.gallery?.length ? section.gallery.map((image, imageIndex) => optionalImage(image, fb?.gallery?.[imageIndex], 'card')).filter(Boolean) as CmsPageSection['gallery'] : fb?.gallery || [],
        faqs: section.faqs?.length ? section.faqs.filter((item) => item.question && item.answer).map((item) => normalizeFaqPair(item.question || '', item.answer || '')) : fb?.faqs || [],
        cta: mapCta(section.cta, fb?.cta),
      }
    })
  return mapped.length ? mapped : fallback
}

function normalizeArticleBlocks(nodes: CmsPortableTextNode[] | undefined): CmsPortableTextNode[] | undefined {
  return nodes?.map((node) => {
    if (node._type === 'block') return {...node, children: node.children?.map((child) => ({...child, text: child.text ? normalizeBuyerFacingClaim(child.text) : child.text}))}
    if (node._type === 'tableBlock') return {
      ...node,
      caption: node.caption ? normalizeBuyerFacingClaim(node.caption) : node.caption,
      rows: node.rows?.map((row) => {
        const rowText = row.cells?.join(' ') || ''
        return {
          ...row,
          cells: row.cells?.map((cell) => {
            if (/sample\s+MOQ|minimum\s+order/i.test(rowText) && /\b1\s*set\b/i.test(cell)) {
              return 'Confirmed according to product and project requirements'
            }
            if (/sample/i.test(rowText) && /\b\d+\s*[-\u2010-\u2015]\s*\d+\s*(?:working\s*)?days\b/i.test(cell)) {
              return 'Confirmed after design, material and project review'
            }
            if (/bulk\s+production/i.test(rowText) && /\b\d+\s*[-\u2010-\u2015]\s*\d+\s*(?:working\s*)?days\b/i.test(cell)) {
              return 'Confirmed after quantity, size breakdown, customization and approvals'
            }
            return normalizeBuyerFacingClaim(cell)
          }),
        }
      }),
    }
    return {...node, title: node.title ? normalizeBuyerFacingClaim(node.title) : node.title, body: node.body ? normalizeBuyerFacingClaim(node.body) : node.body}
  })
}

function sectionsFromArticle(article: SanityArticle, fallback?: CmsArticle) {
  if (article.sections?.length) {
    return article.sections.map((section) => ({title: normalizeBuyerFacingClaim(section.title || 'Section'), content: Array.isArray(section.content) ? section.content.map(normalizeBuyerFacingClaim) : normalizeBuyerFacingClaim(section.content || '')}))
  }
  if (Array.isArray(article.body) && article.body.length) return []
  const body = textFromPortable(article.body)
  if (body) return [{title: 'Article body', content: normalizeBuyerFacingClaim(body)}]
  return fallback?.sections || []
}

const SOCIAL_LINK_LABELS: Array<[keyof NonNullable<SanitySiteSettings['socialLinks']>, string]> = [
  ['facebook', 'Facebook'],
  ['instagram', 'Instagram'],
  ['linkedin', 'LinkedIn'],
  ['youtube', 'YouTube'],
  // Reddit is a personal user profile (/user/...), not a brand page, so it is not shown on the
  // site footer or in Organization sameAs. The Sanity field stays; to display it again, add
  // ['reddit', 'Reddit'] back. TikTok and X are listed and appear automatically once filled.
  ['tiktok', 'TikTok'],
  ['x', 'X'],
]

function mapSocialLinks(social: SanitySiteSettings['socialLinks']): CmsSocialLink[] {
  if (!social) return []
  return SOCIAL_LINK_LABELS
    .map(([key, label]) => ({label, href: (social[key] || '').trim()}))
    .filter((link) => /^https?:\/\//i.test(link.href))
}

export async function getSiteChrome(): Promise<CmsSiteChrome> {
  if (contentSource === 'legacy') return legacySiteChrome
  const [settingsResponse, navResponse, footerResponse, categoryResolution] = await Promise.all([
    sanityQuery<SanitySiteSettings>(siteSettingsQuery, {}, {documentType: 'siteSettings', required: true}),
    sanityQuery<SanityNav>(navigationQuery, {}, {documentType: 'navigationSettings', required: true}),
    sanityQuery<SanityFooter>(footerQuery, {}, {documentType: 'footerSettings'}),
    resolveProductCategories(),
  ])

  if (!settingsResponse.ok && !navResponse.ok && !footerResponse.ok && !categoryResolution.visibilityResolved) return legacySiteChrome

  const settings = settingsResponse.ok ? settingsResponse.result : null
  const nav = navResponse.ok ? navResponse.result : null
  const footer = footerResponse.ok ? footerResponse.result : null
  const siteUrl = cleanSiteUrl(settings?.siteUrl)
  const whatsappNumber = settings?.contactInfo?.whatsappNumber || legacySiteChrome.whatsappNumber
  const whatsappMessage = settings?.contactInfo?.whatsappMessage || legacySiteChrome.whatsappMessage
  const digits = whatsappNumber.replace(/\D/g, '')
  const headerLinks = nav?.headerNavigation?.length
    ? nav.headerNavigation.map(mapLink).filter(Boolean) as CmsLink[]
    : legacySiteChrome.headerNavigation
  const footerColumns = footer?.footerColumns?.length
    ? footer.footerColumns.map((column) => ({
        title: column.title || 'Links',
        links: (column.links || []).map(mapLink).filter(Boolean) as CmsLink[],
      }))
    : legacySiteChrome.footerColumns

  return {
    ...legacySiteChrome,
    brandName: settings?.brandName || legacySiteChrome.brandName,
    logo: optionalImage(settings?.logo, legacySiteChrome.logo, 'card'),
    siteUrl,
    publicEmail: settings?.contactInfo?.publicEmail || legacySiteChrome.publicEmail,
    salesEmail: settings?.contactInfo?.salesEmail || legacySiteChrome.salesEmail,
    whatsappNumber,
    whatsappMessage,
    whatsappHref: digits ? 'https://wa.me/' + digits + '?text=' + encodeURIComponent(whatsappMessage) : legacySiteChrome.whatsappHref,
    alibabaStoreUrl: settings?.contactInfo?.alibabaStoreUrl || legacySiteChrome.alibabaStoreUrl,
    headerNavigation: filterCategoryNavigationLinks(headerLinks, categoryResolution),
    footerColumns: footerColumns.map((column) => ({...column, links: filterCategoryNavigationLinks(column.links, categoryResolution)})),
    copyright: footer?.copyright || settings?.footer?.copyright || legacySiteChrome.copyright,
    address: settings?.contactInfo?.companyAddress || settings?.footer?.address || legacySiteChrome.address,
    socialLinks: mapSocialLinks(settings?.socialLinks),
  }
}

export async function getHomeBrandContent() {
  const chrome = await getSiteChrome()
  const page = await getSitePage('homepage')
  return {
    brandName: chrome.brandName,
    siteUrl: chrome.siteUrl,
    seoTitle: page.seo.title,
    metaDescription: page.seo.description,
    canonicalUrl: page.seo.canonicalUrl || `${chrome.siteUrl}/`,
  }
}

function normalizePageClaims(page: CmsPage): CmsPage {
  return {
    ...page,
    heading: normalizeBuyerFacingClaim(page.heading),
    description: normalizeBuyerFacingClaim(page.description),
    sections: page.sections.map((section) => ({
      ...section,
      body: section.body ? normalizeBuyerFacingClaim(normalizePublicContactText(section.body)) : section.body,
      facts: section.facts?.map(normalizeBuyerFacingClaim),
      stats: section.stats?.map((stat) => ({...stat, value: normalizeBuyerFacingClaim(stat.value)})),
      steps: section.steps?.map((step) => ({...step, description: normalizeBuyerFacingClaim(step.description)})),
      specifications: section.specifications?.map((item) => ({...item, value: normalizeBuyerFacingClaim(item.value)})),
      faqs: section.faqs?.map((faq) => ({...faq, ...normalizeFaqPair(faq.question, faq.answer)})),
    })),
    seo: {...page.seo, description: normalizeBuyerFacingClaim(page.seo.description)},
  }
}

export async function getSitePage(key: string): Promise<CmsPage> {
  const legacy = legacyPages.find((page) => page.key === key) || legacyPages[0]
  if (contentSource === 'legacy') return normalizePageClaims(legacy)
  const response = await sanityQuery<SanityPage>(sitePageByKeyQuery, {key}, {documentType: 'sitePage'})
  const page = response.ok ? response.result : null
  if (!response.ok) return normalizePageClaims(legacy)
  if (!page || !isDocumentVisible(page.publishStatus, contentSource)) return normalizePageClaims(legacy)
  return {
    key,
    slug: page.slug || legacy.slug,
    title: page.internalName || legacy.title,
    eyebrow: page.heroEyebrow || legacy.eyebrow,
    heading: key === 'homepage' ? BUYER_DECISION_HERO_HEADING : normalizeBuyerFacingClaim(page.heroHeading || legacy.heading),
    description: key === 'homepage' ? BUYER_DECISION_HERO_DESCRIPTION : normalizeBuyerFacingClaim(page.heroSubheading || legacy.description),
    image: optionalImage(page.heroImage, legacy.image || {url: '/images/poxiol-v62/about_hero.png', alt: page.internalName || legacy.title}, 'hero'),
    productionMedia: mapProductionMediaSet(page.productionMedia) || legacy.productionMedia,
    heroCta: mapCta(page.heroCTA, legacy.heroCta),
    heroSecondaryCta: mapCta(page.heroSecondaryCTA),
    homepageUspCards: page.homepageUspCards?.filter((card) => card.metric && card.title && card.description).map((card) => ({metric: card.metric || '', title: card.title || '', description: card.description || '', displayOrder: card.displayOrder})),
    homepageSectionHeadings: page.homepageSectionHeadings ? {
      sourcing: {eyebrow: page.homepageSectionHeadings.sourcingEyebrow || 'Factory Specs', title: page.homepageSectionHeadings.sourcingTitle || 'Factory Sourcing Summary', subtitle: page.homepageSectionHeadings.sourcingSubtitle},
      usp: {eyebrow: page.homepageSectionHeadings.uspEyebrow || 'Why POXIOL', title: page.homepageSectionHeadings.uspTitle || 'POXIOL Manufacturing Advantage', subtitle: page.homepageSectionHeadings.uspSubtitle},
      matrix: {eyebrow: page.homepageSectionHeadings.matrixEyebrow || 'Products', title: page.homepageSectionHeadings.matrixTitle || 'Custom Teamwear Matrix'},
      faq: {eyebrow: page.homepageSectionHeadings.faqEyebrow || 'FAQ', title: page.homepageSectionHeadings.faqTitle || 'Custom Teamwear Sourcing Guide'},
    } : undefined,
    inquirySupport: page.inquirySupport,
    sections: mapPageSections(page.contentSections, legacy.sections),
    bottomCta: mapCta(page.bottomCTA, legacy.bottomCta),
    seo: seoFrom(page.seo, legacy.seo),
  } as CmsPage
}

type ProductCategoriesResolution = {categories: CmsProductCategory[]; knownCategorySlugs: Set<string>; visibilityResolved: boolean}

async function resolveProductCategories(): Promise<ProductCategoriesResolution> {
  const response = await sanityQuery<SanityCategory[]>(productCategoriesQuery, {}, {documentType: 'productCategory'})
  const cmsCategories = response.ok ? response.result || [] : []
  const knownCategorySlugs = new Set([
    ...Array.from(exportedCategorySlugs),
    ...cmsCategories.flatMap((category) => category.slug ? [category.slug] : []),
  ])
  const categories = mergeCmsList({
    legacy: legacyProductCategories,
    cms: cmsCategories,
    sourceState: queryState(response),
    mode: getCmsListMode(),
    contentSource,
    mapCms: (category, fallback, index) => mapCategory(category, fallback, index),
  })
    .filter((category) => category.active)
    .sort((a, b) => (a.displayOrder ?? 9999) - (b.displayOrder ?? 9999))
  return {categories, knownCategorySlugs, visibilityResolved: response.ok || contentSource === 'legacy'}
}

export async function getProductCategories(): Promise<CmsProductCategory[]> {
  return (await resolveProductCategories()).categories
}

export async function getProductCategory(slug: string): Promise<CmsProductCategory | null> {
  const fallback = legacyProductCategories.find((category) => category.slug === slug) || null
  const response = await sanityQuery<SanityCategory>(productCategoryBySlugQuery, {slug}, {documentType: 'productCategory'})
  const category = resolveSingle({
    slug,
    legacy: fallback,
    cms: response.ok ? response.result : null,
    sourceState: queryState(response),
    mode: getCmsListMode(),
    contentSource,
    mapCms: (category, itemFallback) => mapCategory(category, itemFallback),
  })
  return category?.active ? category : null
}

type ProductCategoryResolution = {category: CmsProductCategory | null; suppressed: boolean}

async function resolveProductCategory(slug: string): Promise<ProductCategoryResolution> {
  const fallback = legacyProductCategories.find((category) => category.slug === slug) || null
  const response = await sanityQuery<SanityCategory>(productCategoryBySlugQuery, {slug}, {documentType: 'productCategory'})
  if (!response.ok || contentSource === 'legacy') return {category: fallback, suppressed: false}

  const cms = response.result
  if (cms?.publishStatus === 'unpublished') return {category: null, suppressed: true}
  if (cms && isDocumentVisible(cms.publishStatus, contentSource)) {
    const category = mapCategory(cms, fallback || undefined)
    return category?.active ? {category, suppressed: false} : {category: null, suppressed: true}
  }
  if (getCmsListMode() === 'strict') return {category: null, suppressed: false}
  return {category: fallback, suppressed: false}
}

export async function getProducts(categorySlug?: string, listMode: CmsListMode = getCmsListMode()): Promise<CmsProduct[]> {
  const categoryResolution = await resolveProductCategories()
  const visibleCategorySlugs = new Set(categoryResolution.categories.map((category) => category.slug))
  const legacy = categorySlug ? legacyProducts.filter((product) => product.categorySlug === categorySlug) : legacyProducts
  const response = await sanityQuery<SanityProduct[]>(categorySlug ? productsByCategoryQuery : productsQuery, categorySlug ? {categorySlug} : {}, {documentType: 'product'})
  return resolveProductsForCategoryVisibility(categoryResolution.visibilityResolved, legacy, () => mergeCmsList({
    legacy: legacy.filter((product) => !product.categorySlug || visibleCategorySlugs.has(product.categorySlug)),
    cms: response.ok ? response.result || [] : [],
    sourceState: queryState(response),
    mode: listMode,
    contentSource,
    mapCms: (product, fallback, index) => mapProduct(product, fallback || legacyProducts.find((item) => item.slug === product.slug), index),
  })
    .filter((product) => !product.categorySlug || visibleCategorySlugs.has(product.categorySlug))
    .sort((a, b) => (a.displayOrder ?? 9999) - (b.displayOrder ?? 9999)))
}

export async function getProduct(slug: string): Promise<CmsProduct | null> {
  const fallback = legacyProducts.find((product) => product.slug === slug) || null
  const categoryResolution = await resolveProductCategories()
  const response = await sanityQuery<SanityProduct>(productBySlugQuery, {slug}, {documentType: 'product'})
  if (!categoryResolution.visibilityResolved) return fallback
  const product = resolveSingle({
    slug,
    legacy: fallback,
    cms: response.ok ? response.result : null,
    sourceState: queryState(response),
    mode: getCmsListMode(),
    contentSource,
    mapCms: (product, itemFallback) => mapProduct(product, itemFallback),
  })
  if (product?.categorySlug && !categoryResolution.categories.some((category) => category.slug === product.categorySlug)) return null
  return product
}

export async function getProjects(): Promise<CmsProject[]> {
  const response = await sanityQuery<SanityCaseStudy[]>(caseStudiesQuery, {}, {documentType: 'caseStudy'})
  return mergeCmsList({
    legacy: legacyProjects,
    cms: response.ok ? response.result || [] : [],
    sourceState: queryState(response),
    mode: getCmsListMode(),
    contentSource,
    mapCms: (project, fallback, index) => mapProject(project, fallback, index),
  }).sort((a, b) => (a.displayOrder ?? 9999) - (b.displayOrder ?? 9999))
}

export async function getProject(slug: string): Promise<CmsProject | null> {
  const fallback = legacyProjects.find((project) => project.slug === slug) || null
  const response = await sanityQuery<SanityCaseStudy>(caseStudyBySlugQuery, {slug}, {documentType: 'caseStudy'})
  return resolveSingle({
    slug,
    legacy: fallback,
    cms: response.ok ? response.result : null,
    sourceState: queryState(response),
    mode: getCmsListMode(),
    contentSource,
    mapCms: (project, itemFallback) => mapProject(project, itemFallback),
  })
}

function faqKey(question: string, category?: string) {
  return (category || 'General') + '::' + question
}

function groupsFromFaqItems(items: Array<{category?: string; question: string; answer: string}>): CmsFaqGroup[] {
  const groups = new Map<string, CmsFaqGroup>()
  for (const faq of items) {
    const category = faq.category || 'General'
    const group = groups.get(category) || {category, items: []}
    group.items.push({question: faq.question, answer: faq.answer})
    groups.set(category, group)
  }
  return Array.from(groups.values()).filter((group) => group.items.length)
}

function withBuyerDecisionFaqs(groups: CmsFaqGroup[]): CmsFaqGroup[] {
  const decisionQuestions = new Set(BUYER_DECISION_FAQS.map((faq) => faq.question))
  const remaining = groups
    .map((group) => ({...group, items: group.items.filter((item) => !decisionQuestions.has(item.question)).map(reviewBuyerFaq)}))
    .filter((group) => group.items.length)
  return [{category: 'Buyer Decision Guide', items: BUYER_DECISION_FAQS}, ...remaining]
}

function withUniqueFaqQuestions(groups: CmsFaqGroup[]): CmsFaqGroup[] {
  const seen = new Set<string>()
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const key = item.question.trim().toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      }),
    }))
    .filter((group) => group.items.length)
}

export async function getFaqGroups(): Promise<CmsFaqGroup[]> {
  if (contentSource === 'legacy') return withUniqueFaqQuestions(withBuyerDecisionFaqs(legacyFaqGroups))
  const response = await sanityQuery<SanityFaq[]>(faqItemsQuery, {}, {documentType: 'faqItem'})
  if (!response.ok) return withUniqueFaqQuestions(withBuyerDecisionFaqs(legacyFaqGroups))

  const cms = response.result || []
  const legacyItems = legacyFaqGroups.flatMap((group) => group.items.map((item) => ({category: group.category, ...item, ...normalizeFaqPair(item.question, item.answer)})))
  const suppressed = new Set(cms.filter((faq) => faq.publishStatus === 'unpublished' && faq.question).map((faq) => faqKey(normalizeBuyerFacingQuestion(faq.question as string), faqCategoryName(faq.category))))
  const visibleCms = cms
    .filter((faq) => faq.question && isDocumentVisible(faq.publishStatus, contentSource))
    .map((faq) => ({category: faqCategoryName(faq.category), ...normalizeFaqPair(faq.question as string, textFromPortable(faq.answer))}))

  const cmsByKey = new Map(visibleCms.map((faq) => [faqKey(faq.question, faq.category), faq]))
  const merged: Array<{category?: string; question: string; answer: string}> = []
  for (const legacy of legacyItems) {
    const key = faqKey(legacy.question, faqCategoryName(legacy.category))
    if (suppressed.has(key)) continue
    merged.push(cmsByKey.get(key) || legacy)
    cmsByKey.delete(key)
  }
  merged.push(...Array.from(cmsByKey.values()))
  return withUniqueFaqQuestions(withBuyerDecisionFaqs(groupsFromFaqItems(merged)))
}

function mapArticle(article: SanityArticle, fallback: CmsArticle | undefined, index = 0): CmsArticle | null {
  if (!article.slug || !article.title || !isDocumentVisible(article.publishStatus, contentSource)) return null
  const articleType = article.articleType === 'blog' || article.articleType === 'resource' ? article.articleType : 'guide'
  const body = textFromPortable(article.body)
  return reviewMoqGuide({
    slug: article.slug,
    title: normalizeBuyerFacingClaim(article.title),
    excerpt: normalizeBuyerFacingClaim(article.excerpt || fallback?.excerpt || body || article.title),
    intro: normalizeBuyerFacingClaim(article.slug === 'teamwear-manufacturer-evaluation-checklist'
      ? article.summary || article.excerpt || fallback?.intro || body || article.title
      : article.excerpt || fallback?.intro || body || article.title),
    eyebrow: fallback?.eyebrow || (articleType === 'blog' ? 'Blog' : articleType === 'resource' ? 'Resource' : 'Guide'),
    featuredImage: optionalImage(article.featuredImage || article.heroImage, fallback?.featuredImage, 'hero'),
    imageStatus: fallback?.imageStatus,
    body: normalizeBuyerFacingClaim(body || fallback?.body || article.excerpt || ''),
    bodyBlocks: normalizeArticleBlocks(Array.isArray(article.body) ? article.body : fallback?.bodyBlocks),
    articleType,
    author: article.authorName || fallback?.author || 'POXIOL Editorial Team',
    reviewedBy: article.reviewedByName || fallback?.reviewedBy,
    methodology: normalizeBuyerFacingClaim(article.methodology || fallback?.methodology || ''),
    references: article.references?.length ? article.references : fallback?.references || [],
    publishedAt: article.publishedAt || fallback?.publishedAt,
    updatedAt: article.slug === 'custom-basketball-uniform-cost-factors' && fallback?.updatedAt
      && (!article.updatedAt || Date.parse(article.updatedAt) < Date.parse(fallback.updatedAt))
      ? fallback.updatedAt : article.updatedAt || fallback?.updatedAt,
    relatedProducts: mapRelated(article.relatedProducts, '/products/').length ? mapRelated(article.relatedProducts, '/products/') : fallback?.relatedProducts || [],
    relatedCategories: mapRelated(article.relatedCategories, '/products/').length ? mapRelated(article.relatedCategories, '/products/') : fallback?.relatedCategories || [],
    relatedCaseStudies: mapRelated(article.relatedCaseStudies, '/projects/').length ? mapRelated(article.relatedCaseStudies, '/projects/') : fallback?.relatedCaseStudies || [],
    relatedArticles: mapArticleRelated(article.relatedArticles).length ? mapArticleRelated(article.relatedArticles) : fallback?.relatedArticles || [],
    faqs: article.relatedFaqs?.length ? article.relatedFaqs.filter((faq) => faq.question).map((faq) => normalizeFaqPair(faq.question as string, textFromPortable(faq.answer))) : fallback?.faqs || [],
    cta: mapCta(article.cta, fallback?.cta),
    secondaryCta: fallback?.secondaryCta,
    sections: sectionsFromArticle(article, fallback),
    seo: seoFrom(article.seo, fallback?.seo || {title: article.title, description: article.excerpt || body || article.title}),
    displayOrder: article.displayOrder ?? fallback?.displayOrder ?? index,
  })
}

export async function getArticles(type?: CmsArticle['articleType']): Promise<CmsArticle[]> {
  const legacy = type ? legacyArticles.filter((article) => article.articleType === type) : legacyArticles
  const response = await sanityQuery<SanityArticle[]>(articlesQuery, {}, {documentType: 'article'})
  const merged = mergeCmsList({
    legacy,
    cms: response.ok ? response.result || [] : [],
    sourceState: queryState(response),
    mode: getCmsListMode(),
    contentSource,
    mapCms: (article, fallback, index) => mapArticle(article, fallback || legacyArticles.find((item) => item.slug === article.slug), index),
  })
  const controlled = type && type !== 'resource' ? [] : week3Guides
  const bySlug = new Map<string, CmsArticle>()
  for (const article of [...merged, ...controlled]) bySlug.set(article.slug, article)
  return Array.from(bySlug.values())
    .filter((article) => !type || article.articleType === type)
    .sort((a, b) => (a.displayOrder ?? 9999) - (b.displayOrder ?? 9999))
}

export async function getArticle(slug: string): Promise<CmsArticle | null> {
  const controlled = getWeek3GuideBySlug(slug)
  if (controlled) return controlled
  const fallback = legacyArticles.find((article) => article.slug === slug) || null
  const response = await sanityQuery<SanityArticle>(articleBySlugQuery, {slug}, {documentType: 'article'})
  return resolveSingle({
    slug,
    legacy: fallback,
    cms: response.ok ? response.result : null,
    sourceState: queryState(response),
    mode: getCmsListMode(),
    contentSource,
    mapCms: (article, itemFallback) => mapArticle(article, itemFallback),
  })
}

export async function getMatchedFaqsForProductCategory(categorySlug: string, fallback: CmsFaqItem[] = [], categoryTitle?: string): Promise<CmsFaqItem[]> {
  if (contentSource === 'legacy') return fallback
  const response = await sanityQuery<SanityFaq[]>(faqItemsQuery, {}, {documentType: 'faqItem'})
  if (!response.ok) return fallback
  const matched = (response.result || [])
    .filter((faq) => faqMatchesCategory(faq, categorySlug, categoryTitle))
    .map(mapFaqItem)
    .filter(Boolean) as CmsFaqItem[]
  return matched.length ? matched.slice(0, 8) : fallback
}

export async function getMatchedFaqsForProduct(productSlug: string, fallback: CmsFaqItem[] = [], categorySlug?: string): Promise<CmsFaqItem[]> {
  if (contentSource === 'legacy') return fallback
  const response = await sanityQuery<SanityFaq[]>(faqItemsQuery, {}, {documentType: 'faqItem'})
  if (!response.ok) return fallback
  const matched = (response.result || [])
    .filter((faq) => faqMatchesProduct(faq, productSlug, categorySlug))
    .map(mapFaqItem)
    .filter(Boolean) as CmsFaqItem[]
  return matched.length ? matched.slice(0, 8) : fallback
}

const strictSportsProductCardCategories = new Set([
  'training-wear',
  'hoodies-jackets',
  'team-accessories',
])

function resolveSportsProductCards(
  productCards: SportsPageData['productTypes'],
  legacyData: SportsPageData,
  strictProductCards: boolean,
): Pick<SportsPageData, 'productTypes' | 'features'> {
  if (strictProductCards || productCards.length) {
    return {productTypes: productCards, features: productCards.slice(0, 4)}
  }
  return {productTypes: legacyData.productTypes, features: legacyData.features}
}

export async function getCmsSportsPageBySlug(legacyData: SportsPageData): Promise<SportsPageData | null> {
  const categorySlug = legacyData.slug.replace(/^products\//, '')
  const strictProductCards = strictSportsProductCardCategories.has(categorySlug)
  const productListMode = strictProductCards ? 'strict' : getCmsListMode()
  const [resolution, products] = await Promise.all([resolveProductCategory(categorySlug), getProducts(categorySlug, productListMode)])
  if (resolution.suppressed) {
    if (getCmsListMode() === 'strict') return null
    return {...legacyData, noIndex: true}
  }
  const {category} = resolution


  if (!category) return getCmsListMode() === 'strict' ? null : legacyData
  const matchedFaqs = await getMatchedFaqsForProductCategory(categorySlug, category.relatedFaqs?.length ? category.relatedFaqs : legacyData.faqs, category.title)
  const productCards = products.map((product) => ({title: product.title, description: product.description}))
  const resolvedProductCards = resolveSportsProductCards(productCards, legacyData, strictProductCards)
  return {
    ...legacyData,
    metaTitle: category.seo.title,
    metaDescription: category.seo.description,
    eyebrow: category.shortName || legacyData.eyebrow,
    h1: category.title || legacyData.h1,
    heroText: category.description || legacyData.heroText,
    // Sports media is default-deny until the CMS schema carries explicit brand-rights review metadata.
    // CMS may continue to overlay buyer-facing text, but cannot replace reviewed POXIOL media.
    heroImage: legacyData.heroImage,
    primaryKeyword: category.title || legacyData.primaryKeyword,
    ...resolvedProductCards,
    designs: legacyData.designs,
    faqs: matchedFaqs.length ? matchedFaqs : legacyData.faqs,
    noIndex: category.seo.noIndex,
  }
}

function basketballProcurementTable(
  fallback: SportsPageData['procurementTable'],
  standards: SanityProcurementStandards | null,
): SportsPageData['procurementTable'] {
  if (!standards) return fallback
  const approved = [
    {item: 'Sample MOQ', specification: 'Confirmed during project consultation'},
    {item: 'Sample production', specification: 'Confirmed during project consultation'},
    {item: 'Bulk production', specification: 'Confirmed according to quantity, customization and the current production schedule'},
    {item: 'Quality control', specification: standards.qcStandard || 'Inspection before shipment'},
    {item: 'Size tolerance', specification: 'Confirmed against the approved project size specification'},
    {item: 'Mixed sizes', specification: standards.mixedSizes || 'Mixed adult and youth sizes are supported'},
  ]
  const replacementTokens = ['sample support', 'sample moq', 'sample production', 'bulk production', 'quality control', 'size tolerance', 'mixed sizes']
  return [...fallback.filter((row) => !replacementTokens.includes(row.item.toLowerCase())), ...approved]
}

export async function getBasketballDecisionPage(legacyData: SportsPageData): Promise<SportsPageData | null> {
  const base = await getCmsSportsPageBySlug(legacyData)
  if (!base || contentSource === 'legacy') return base

  const [categoryResponse, procurementResponse] = await Promise.all([
    sanityQuery<SanityCategory>(productCategoryBySlugQuery, {slug: 'basketball-uniforms'}, {documentType: 'productCategory'}),
    sanityQuery<SanityProcurementStandards>(procurementStandardsQuery, {}, {documentType: 'procurementStandards'}),
  ])
  if (!categoryResponse.ok || !categoryResponse.result) return base
  const category = categoryResponse.result
  if (!isDocumentVisible(category.publishStatus, contentSource)) return base

  const decisionSections = mapPageSections(
    sortByDisplayOrder((category.decisionSections || []).filter((section) => section.enabled !== false)),
    [],
  )
  const relatedCases = mapRelated(category.relatedCaseStudies, '/projects/').map((item) => ({title: item.label, href: item.href}))
  const cmsRelatedGuides = mapArticleRelated(category.relatedGuides).map((item) => ({title: item.label, href: item.href}))
  const relatedGuides = [...cmsRelatedGuides, ...(base.relatedGuides || [])].filter((item, index, list) => {
    const key = item.href || ("slug" in item ? item.slug : undefined)
    return list.findIndex((candidate) => (candidate.href || ("slug" in candidate ? candidate.slug : undefined)) === key) === index
  })

  return {
    ...base,
    h1: category.heroTitle || base.h1,
    heroImageAlt: category.heroImage?.altText || base.heroImageAlt || base.h1,
    heroProofPoints: category.heroProofPoints?.length ? category.heroProofPoints : base.heroProofPoints,
    buyerTypes: category.buyerTypes?.length
      ? category.buyerTypes.map((title, index) => ({
          title,
          description: base.buyerTypes[index]?.description || 'Basketball uniform sourcing support based on the confirmed roster, artwork and delivery plan.',
        }))
      : base.buyerTypes,
    features: category.keyFeatures?.length
      ? category.keyFeatures.map((title, index) => ({
          title,
          description: category.coreBenefits?.[index] || base.features[index]?.description || 'Confirm this specification during artwork and sample review.',
        }))
      : base.features,
    decisionSections: decisionSections.length ? decisionSections : base.decisionSections,
    relatedCases: relatedCases.length ? relatedCases : base.relatedCases,
    relatedGuides: relatedGuides.length ? relatedGuides : base.relatedGuides,
    primaryCta: mapCta(category.primaryCta, base.primaryCta),
    secondaryCta: mapCta(category.secondaryCta, base.secondaryCta),
    bottomCta: mapCta(category.bottomCta, base.bottomCta),
    procurementTable: basketballProcurementTable(base.procurementTable, procurementResponse.ok ? procurementResponse.result : null),
  }
}

export async function getBasketballPreviewPage(legacyData: SportsPageData): Promise<SportsPageData | null> {
  return getBasketballDecisionPage(legacyData)
}

function legacyHomeRows(): CmsHomeContent['sourcingRows'] {
  return [
    {item: 'Core Expertise', capability: 'B2B teamwear experience with project planning based on confirmed requirements.'},
    {item: 'Main Products', capability: 'Sublimated basketball uniforms, soccer kits, training wear, hoodies and sports team accessories.'},
    {item: 'Sample MOQ', capability: 'Confirmed during project consultation.'},
    {item: 'Sample Production', capability: 'Confirmed during project consultation.'},
    {item: 'Bulk Production', capability: 'Confirmed according to quantity, customization and the current production schedule.'},
    {item: 'Quality Control', capability: 'Quality control: Inspection before shipment.'},
    {item: 'Size Tolerance', capability: 'Size tolerance: +/-2 cm.'},
    {item: 'Mixed Sizes', capability: 'Mixed adult and youth sizes are supported.'},
    {item: 'Shipping Support', capability: 'Global shipping support is planned according to the confirmed destination and shipping method.'},
  ]
}

function homeCategoriesFromLegacy(): CmsHomeCategory[] {
  return sportsCategories.map((sport) => ({
    title: sport.title,
    description: sport.description,
    cta: sport.cta,
    href: sport.href,
    image: {url: sport.image, alt: `POXIOL ${sport.title} Custom Manufacturer`},
  }))
}

function normalizeHomepageSeo(seo: CmsSeo): CmsSeo {
  return {
    ...seo,
    description: normalizeHomepageClaim(seo.description)
      .replace(/Elite\s+B2B\s+custom\s+teamwear\s+manufacturer/gi, 'POXIOL supports B2B custom teamwear projects'),
  }
}

function normalizeHomepageClaim(value: string): string {
  return value
    .replace(/MOQ\s*:?\s*1\s*set/gi, 'Project MOQ confirmed during consultation')
    .replace(/Sample\s*(?:Production|Time|Timing)?\s*:?\s*2\s*[-–]\s*3\s*(?:working\s*)?days(?:\s*after\s*mockup\s*(?:approval|confirmation))?/gi, 'Sample timing confirmed during project consultation')
    .replace(/Bulk\s*(?:Production|Time|Timing)?\s*:?\s*7\s*[-–]\s*12\s*(?:working\s*)?days(?:\s*after\s*(?:sample|artwork)\s*approval)?/gi, 'Bulk production timing confirmed by project')
    .replace(/(?:Free\s*)?Mockup\s*(?:in|within)?\s*2\s*(?:h|hours)/gi, 'Mockup support after project requirements are reviewed')
    .replace(/within\s*2\s*hours/gi, 'after project requirements are reviewed')
}
function normalizeSampleMoq(value?: string): string {
  return value && /1\s*set/i.test(value) ? STANDARD_SAMPLE_MOQ : STANDARD_SAMPLE_MOQ
}

function normalizeSampleProduction(value?: string): string {
  return value && /2\s*[-–]\s*3/i.test(value) ? STANDARD_SAMPLE_PRODUCTION : STANDARD_SAMPLE_PRODUCTION
}

function normalizeBulkProduction(time?: string, note?: string): string {
  const timeline = time && /7\s*[-–]\s*12/i.test(time) ? STANDARD_BULK_PRODUCTION : STANDARD_BULK_PRODUCTION
  const scheduleNote = note || STANDARD_BULK_NOTE
  return `${timeline} ${scheduleNote}`
}

function normalizeQualityControl(qc?: string, tolerance?: string): string {
  const qcText = qc && /inspection/i.test(qc) ? STANDARD_QC : STANDARD_QC
  const toleranceText = tolerance && /2\s*cm/i.test(tolerance) ? STANDARD_SIZE_TOLERANCE : STANDARD_SIZE_TOLERANCE
  return `${qcText} ${toleranceText}`
}
function normalizeHomepageFaqs(faqs: CmsHomeContent['faqs']): CmsHomeContent['faqs'] {
  const normalized = faqs.map((faq) => ({
    ...faq,
    answer: faq.question === HOMEPAGE_PRODUCTION_TIME_QUESTION
      ? HOMEPAGE_PRODUCTION_TIME_ANSWER
      : normalizeHomepageClaim(faq.answer),
  }))
  return normalized.some((faq) => faq.question === HOMEPAGE_PRODUCTION_TIME_QUESTION)
    ? normalized.slice(0, 7)
    : [...normalized.slice(0, 6), {question: HOMEPAGE_PRODUCTION_TIME_QUESTION, answer: HOMEPAGE_PRODUCTION_TIME_ANSWER}]
}

function normalizeHomepageUspCards(cards: Array<{metric: string; title: string; description: string}>): Array<{metric: string; title: string; description: string}> {
  return cards.map((card) => {
    const text = `${card.metric} ${card.title} ${card.description}`
    if (/bulk production|7-21|7–21|15-25|15–25/i.test(text)) {
      return {
        metric: 'Project Schedule',
        title: 'Bulk Production',
        description: STANDARD_BULK_PRODUCTION,
      }
    }
    if (/sample production|sample time|2-3|2–3/i.test(text)) {
      return {
        metric: 'Project Review',
        title: 'Sample Planning',
        description: STANDARD_SAMPLE_PRODUCTION,
      }
    }
    return {
      ...card,
      metric: normalizeHomepageClaim(card.metric),
      title: normalizeHomepageClaim(card.title),
      description: normalizeHomepageClaim(card.description),
    }
  })
}

export async function getHomepageContent(): Promise<CmsHomeContent> {
  const [chrome, page, categories, faqGroups, procurement] = await Promise.all([
    getSiteChrome(),
    getSitePage('homepage'),
    getProductCategories(),
    getFaqGroups(),
    sanityQuery<SanityProcurementStandards>(procurementStandardsQuery, {}, {documentType: 'procurementStandards'}),
  ])
  const cmsCategories = categories.filter((category) => category.homepageVisibility !== false).slice(0, 12).map((category) => ({
    title: category.title,
    description: category.description,
    cta: `View ${category.title}`,
    href: `/products/${category.slug}/`,
    image: category.image,
  }))
  const faqs = normalizeHomepageFaqs(faqGroups.flatMap((group) => group.items).slice(0, 7))
  const procurementData = procurement.ok ? procurement.result : null
  const procurementRows = procurementData
    ? [
        {item: 'Sample MOQ', capability: 'Confirmed during project consultation.'},
        {item: 'Sample Production', capability: 'Confirmed during project consultation.'},
        {item: 'Mockup Time', capability: 'Confirmed after complete project requirements are reviewed.'},
        {item: 'Bulk Production', capability: 'Confirmed according to quantity, customization and the current production schedule.'},
        {item: 'Quality Control', capability: normalizeQualityControl(procurementData.qcStandard || procurementData.qualityPromise, procurementData.sizeTolerance)},
        {item: 'Shipping Notes', capability: procurementData.mixedSizes || STANDARD_MIXED_SIZES},      ]
    : legacyHomeRows()

  const pageAny = page as CmsPage & {
    heroSecondaryCta?: CmsCta
    homepageUspCards?: Array<{metric: string; title: string; description: string; displayOrder?: number}>
    homepageSectionHeadings?: CmsHomeContent['sectionHeadings']
    inquirySupport?: {title?: string; description?: string}
  }
  const ctaSection = page.sections.find((section) => section.type === 'cta')
  const evidenceSection = page.sections.find((section) => section.type === 'evidenceGrid')

  return {
    brandName: chrome.brandName,
    siteUrl: chrome.siteUrl,
    productionMedia: page.productionMedia,
    heroEyebrow: page.eyebrow || 'B2B Custom Teamwear',
    heroHeading: BUYER_DECISION_HERO_HEADING,
    heroDescription: BUYER_DECISION_HERO_DESCRIPTION,
    heroImage: page.image || {url: '/images/poxiol-v62/home_hero_v62_desktop.webp', alt: 'POXIOL Custom Teamwear Uniforms Factory'},
    heroPrimaryCta: {label: APPROVED_CTA_LABELS.primary, href: '/free-mockup/'},
    heroSecondaryCta: {label: APPROVED_CTA_LABELS.quote, href: '/get-quote/'},
    trustChips: (evidenceSection?.facts?.length ? evidenceSection.facts : ['Project MOQ Confirmed by Consultation', 'Mockup Plan Confirmed by Project', 'QC Before Shipment']).map(normalizeHomepageClaim),
    trustSections: contentSource === 'legacy' ? homeTrustSections : page.sections.length ? page.sections.filter((section) => section.type !== 'cta') : homeTrustSections,
    sourcingRows: procurementRows.map((row) => ({...row, capability: normalizeBuyerFacingClaim(row.capability)})),
    uspCards: normalizeHomepageUspCards(pageAny.homepageUspCards?.length ? sortByDisplayOrder(pageAny.homepageUspCards).filter((card) => card.metric && card.title && card.description).map((card) => ({metric: card.metric, title: card.title, description: card.description})) : uspCards),
    categories: cmsCategories.length ? cmsCategories : homeCategoriesFromLegacy(),
    sectionHeadings: pageAny.homepageSectionHeadings || {
      sourcing: {eyebrow: 'Factory Specs', title: 'Factory Sourcing Summary'},
      usp: {eyebrow: 'Trust', title: 'Why Buyers Choose POXIOL'},
      matrix: {eyebrow: 'Products', title: 'Custom Teamwear Products'},
      faq: {eyebrow: 'FAQ', title: 'Custom Teamwear Sourcing Guide'},
    },
    inquiryTitle: normalizeHomepageClaim(ctaSection?.title || 'Build Your Teamwear Project'),
    inquiryDescription: normalizeHomepageClaim(ctaSection?.body || 'Submit your project details for review. POXIOL reviews your logo, quantity and deadline to prepare a mockup and project-specific production plan.'),
    inquirySupportTitle: pageAny.inquirySupport?.title || 'B2B Support',
    inquirySupportDescription: normalizeHomepageClaim(pageAny.inquirySupport?.description || 'Share the tournament date and project requirements by WhatsApp so the available sample and production schedule can be confirmed.'),
    faqs: BUYER_DECISION_FAQS,
    bottomCta: page.bottomCta,
    seo: normalizeHomepageSeo(page.seo),
  }
}
