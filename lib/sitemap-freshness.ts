const BASELINE_LAST_MODIFIED = new Date('2026-08-29T00:00:00.000Z')
const AI_DISCOVERY_TRUTH_RELEASE = new Date('2026-09-13T00:00:00.000Z')
const GEO_CONTENT_RELEASE = new Date('2026-11-15T00:00:00.000Z')
// Pages whose substance changed on 2026-11-16: the seven explainers were published, three
// sport pages gained long-form sections, three product pages had their FAQ sets scoped, the
// factory page lost two shared answers, and the two resource guides had theirs scoped by sport.
// Without this the sitemap would tell crawlers those pages were last touched on 2026-08-29.
const SEO_POLISH_RELEASE = new Date('2026-11-16T00:00:00.000Z')

const SEO_POLISH_ROUTES = new Set([
  '/basketball-positions-explained/',
  '/soccer-offside-rule-explained/',
  '/baseball-positions-and-numbers-explained/',
  '/what-the-a-and-c-mean-on-a-jersey/',
  '/team-name-ideas-for-sports-clubs/',
  '/volleyball-positions-explained/',
  '/football-positions-explained/',
  '/products/rugby-uniforms/',
  '/products/cricket-uniforms/',
  '/products/running-track-uniforms/',
  '/products/soccer-jerseys/',
  '/products/training-wear/',
  '/products/hoodies-jackets/',
  '/products/team-accessories/',
  '/factory/',
  '/resources/',
  '/solutions/',
  '/privacy-policy/',
  '/resources/custom-basketball-uniform-manufacturer-guide/',
  '/resources/custom-soccer-kits-wholesale-guide/',
])

const GEO_CONTENT_ROUTES = new Set([
  '/solutions/',
  '/shipping-after-sales/',
  '/certificates-testing/',
  '/fabric-guide/',
  '/blog/',
  '/terms/',
  '/intellectual-property-policy/',
  '/products/',
  '/oem-odm/',
  '/resources/',
  '/projects/',
  '/products/rugby-uniforms/',
  '/products/cricket-uniforms/',
])

const AI_DISCOVERY_TRUTH_ROUTES = new Set([
  '/',
  '/about/',
  '/faq/',
  '/get-quote/',
  '/resources/',
  '/guides/b2b-sourcing-faq/',
  '/guides/how-to-choose-teamwear-manufacturer-china/',
  '/products/hoodies-jackets/',
  '/products/team-accessories/',
  '/products/training-wear/',
  '/how-to-choose-a-teamwear-manufacturer/',
  '/custom-soccer-uniforms-for-academies/',
  '/soccer-jersey-supplier-australia/',
  '/custom-baseball-jerseys-for-clubs/',
  '/soccer-teamwear-supplier-usa/',
  '/custom-volleyball-uniforms-for-schools/',
  '/oem-soccer-apparel-manufacturer/',
  '/soccer-teamwear-supplier-uk/',
  '/custom-basketball-jerseys-melbourne/',
  '/custom-soccer-kits-london/',
  '/custom-teamwear-new-york/',
])

const BUYER_GUIDANCE_RELEASE = new Date('2026-12-13T00:00:00.000Z')
const BUYER_GUIDANCE_ROUTES = new Set([
  '/guides/basketball-uniform-size-guide/',
  '/guides/sublimation-printing-guide/',
  '/resources/private-label-teamwear-launch-checklist/',
  '/resources/sports-uniform-fabric-guide/',
  '/resources/custom-basketball-uniform-manufacturer-guide/',
  '/resources/custom-soccer-kits-wholesale-guide/',
  '/products/training-wear/',
  '/oem-soccer-apparel-manufacturer/',
  '/oem-basketball-apparel-manufacturer/',
  '/custom-soccer-uniforms-for-academies/',
  '/what-the-a-and-c-mean-on-a-jersey/',
  '/basketball-positions-explained/',
  '/volleyball-positions-explained/',
  '/football-positions-explained/',
  '/', '/products/basketball-uniforms/', '/products/soccer-jerseys/',
  '/guides/custom-basketball-uniform-cost-factors/', '/private-label-teamwear/', '/oem-odm/',
  '/about/', '/resources/', '/projects/', '/projects/school-athletics-multi-sport-program/',
  '/resources/custom-teamwear-moq-production-time/', '/faq/', '/sample-order/', '/free-mockup/',
])

const PLANNER_RELEASE = new Date('2026-12-15T00:00:00.000Z')
const PLANNER_ROUTES = new Set([
  '/oem-odm/', '/sample-order/',
  '/resources/custom-soccer-kits-wholesale-guide/', '/oem-soccer-apparel-manufacturer/',
  '/get-quote/', '/contact/', '/free-mockup/', '/solutions/', '/quality-control-process/',
  '/products/soccer-jerseys/', '/products/basketball-uniforms/', '/products/training-wear/',
  '/private-label-teamwear/',
])

const ORDER_EXAMPLES_RELEASE = new Date('2026-12-15T00:00:00.000Z')
const ORDER_EXAMPLE_ROUTES = new Set([
  '/what-the-a-and-c-mean-on-a-jersey/', '/basketball-positions-explained/',
  '/volleyball-positions-explained/', '/football-positions-explained/',
  '/custom-soccer-uniforms-for-academies/', '/oem-basketball-apparel-manufacturer/',
])

const INDEX_REPAIR_ROUTES = new Set([
  '/solutions/',
  '/resources/',
  '/blog/',
  '/custom-baseball-jerseys-for-clubs/',
  '/oem-baseball-apparel-manufacturer/',
  '/custom-volleyball-uniforms-for-schools/',
  '/soccer-teamwear-supplier-usa/',
  '/soccer-teamwear-supplier-uk/',
  '/soccer-jersey-supplier-australia/',
  '/oem-vs-odm-sportswear/',
  '/customization/',
  '/customization/logo-name-number/',
])

const BUYER_REVIEW_ROUTES = new Set([
  '/projects/', '/projects/distributor-bulk-teamwear-program/', '/projects/usa-basketball-academy-uniform-program/',
  '/projects/australia-soccer-club-kit-project/', '/projects/school-athletics-multi-sport-program/', '/projects/middle-east-sports-event-program/',
  '/products/basketball-uniforms/', '/custom-baseball-softball-uniforms/', '/products/training-wear/',
  '/private-label-teamwear/', '/quality-control-process/', '/certificates-testing/', '/oem-odm/',
  '/sample-order/', '/oem-volleyball-apparel-manufacturer/',
])

// Substantive copy and form changes only. Shared navigation and label-only edits keep their original dates.
const PROCUREMENT_REVIEW_ROUTES = new Set([
  '/basketball-positions-explained/',
  '/what-the-a-and-c-mean-on-a-jersey/',
  '/volleyball-positions-explained/',
  '/football-positions-explained/',
  '/soccer-teamwear-supplier-usa/',
  '/soccer-teamwear-supplier-uk/',
  '/soccer-jersey-supplier-australia/',
  '/soccer-jersey-buying-guide/',
  '/products/soccer-jerseys/',
  '/factory/',
  '/certificates-testing/',
  '/sample-order/',
  '/get-quote/',
])

// 2026-12-18: depth pass driven by Search Console positions 8-35 with zero clicks.
// /fabric-guide/ gained four questions, a season-behaviour table and six onward links;
// /oem-odm/ gained the ownership matrix, failure modes and the cost split;
// /products/basketball-uniforms/ gained the supplier-comparison layer; and the
// POXIOL-vs-Wooter comparison page was published, which is why the hub changed too.
const P2_DEPTH_RELEASE = new Date('2026-12-18T00:00:00.000Z')
const P2_DEPTH_ROUTES = new Set([
  '/fabric-guide/',
  '/oem-odm/',
  '/products/basketball-uniforms/',
  '/guides/poxiol-vs-wooter-custom-teamwear/',
  '/guides/',
])

function normalizeRoute(route: string): string {
  if (!route || route === '/') return '/'
  return `/${route.replace(/^\/+|\/+$/g, '')}/`
}

export function getRouteLastModified(route: string, sourceLastModified = BASELINE_LAST_MODIFIED): Date {
  const normalized = normalizeRoute(route)
  const releases = [BASELINE_LAST_MODIFIED.getTime(), sourceLastModified.getTime()]
  if (P2_DEPTH_ROUTES.has(normalized)) releases.push(P2_DEPTH_RELEASE.getTime())
  if (PROCUREMENT_REVIEW_ROUTES.has(normalized)) releases.push(Date.parse('2026-12-17T00:00:00.000Z'))
  if (BUYER_REVIEW_ROUTES.has(normalized) || INDEX_REPAIR_ROUTES.has(normalized) || normalized === '/products/soccer-jerseys/') releases.push(Date.parse('2026-12-16T00:00:00.000Z'))
  if (ORDER_EXAMPLE_ROUTES.has(normalized)) releases.push(ORDER_EXAMPLES_RELEASE.getTime())
  if (PLANNER_ROUTES.has(normalized)) releases.push(PLANNER_RELEASE.getTime())
  if (BUYER_GUIDANCE_ROUTES.has(normalized)) releases.push(BUYER_GUIDANCE_RELEASE.getTime())
  if (SEO_POLISH_ROUTES.has(normalized)) releases.push(SEO_POLISH_RELEASE.getTime())
  if (GEO_CONTENT_ROUTES.has(normalized)) releases.push(GEO_CONTENT_RELEASE.getTime())
  if (AI_DISCOVERY_TRUTH_ROUTES.has(normalized)) releases.push(AI_DISCOVERY_TRUTH_RELEASE.getTime())

  return new Date(Math.max(...releases))
}
