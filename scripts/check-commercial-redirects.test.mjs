import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {test} from 'node:test'

import {parseRedirects} from './generate-cms-redirects.mjs'

const expected = new Map([
  ['/custom-basketball-uniforms', '/products/basketball-uniforms/'],
  ['/custom-basketball-uniforms/', '/products/basketball-uniforms/'],
  ['/custom-soccer-kits', '/products/soccer-jerseys/'],
  ['/custom-soccer-kits/', '/products/soccer-jerseys/'],
  ['/custom-training-wear', '/products/training-wear/'],
  ['/custom-training-wear/', '/products/training-wear/'],
  ['/custom-american-football-uniforms', '/products/'],
  ['/custom-american-football-uniforms/', '/products/'],
  ['/custom-esports-jerseys', '/products/'],
  ['/custom-esports-jerseys/', '/products/'],
  ['/custom-golf-wear', '/products/'],
  ['/custom-golf-wear/', '/products/'],
  ['/custom-ice-hockey-jerseys', '/products/'],
  ['/custom-ice-hockey-jerseys/', '/products/'],
  ['/custom-rugby-uniforms', '/products/rugby-uniforms/'],
  ['/custom-rugby-uniforms/', '/products/rugby-uniforms/'],
  ['/custom-running-marathon-wear', '/products/running-track-uniforms/'],
  ['/custom-running-marathon-wear/', '/products/running-track-uniforms/'],
  ['/custom-tennis-wear', '/products/'],
  ['/custom-tennis-wear/', '/products/'],
  ['/custom-volleyball-uniforms', '/products/'],
  ['/custom-volleyball-uniforms/', '/products/'],
  ['/builder', '/free-mockup/'],
  ['/builder/', '/free-mockup/'],
  ['/ai-summary', '/about/'],
  ['/ai-summary/', '/about/'],
  ['/products/basketball-uniforms-basketball-jerseys', '/products/basketball-uniforms/'],
  ['/products/basketball-uniforms-basketball-jerseys/', '/products/basketball-uniforms/'],
  ['/products/basketball-uniforms-basketball-shorts', '/products/basketball-uniforms/'],
  ['/products/basketball-uniforms-basketball-shorts/', '/products/basketball-uniforms/'],
  ['/products/basketball-uniforms-reversible-jerseys', '/products/basketball-uniforms/'],
  ['/products/basketball-uniforms-reversible-jerseys/', '/products/basketball-uniforms/'],
  ['/products/basketball-uniforms-full-team-sets', '/products/basketball-uniforms/'],
  ['/products/basketball-uniforms-full-team-sets/', '/products/basketball-uniforms/'],
  ['/products/soccer-jerseys-soccer-jerseys', '/products/soccer-jerseys/'],
  ['/products/soccer-jerseys-soccer-jerseys/', '/products/soccer-jerseys/'],
  ['/products/training-wear-training-tops', '/products/training-wear/'],
  ['/products/training-wear-training-tops/', '/products/training-wear/'],
  ['/custom-sports-apparel-distributor', '/private-label-teamwear/'],
  ['/custom-sports-apparel-distributor/', '/private-label-teamwear/'],
  ['/blog/custom-sports-apparel-distributor', '/private-label-teamwear/'],
  ['/blog/custom-sports-apparel-distributor/', '/private-label-teamwear/'],
  ['/customization/private-label', '/private-label-teamwear/'],
  ['/customization/private-label/', '/private-label-teamwear/'],
  ['/sublimation-printing-guide', '/guides/sublimation-printing-guide/'],
  ['/sublimation-printing-guide/', '/guides/sublimation-printing-guide/'],
  ['/blog/best-sportswear-fabrics', '/best-sportswear-fabrics/'],
  ['/blog/best-sportswear-fabrics/', '/best-sportswear-fabrics/'],
  ['/blog/custom-baseball-jerseys-for-clubs', '/custom-baseball-jerseys-for-clubs/'],
  ['/blog/custom-baseball-jerseys-for-clubs/', '/custom-baseball-jerseys-for-clubs/'],
  ['/blog/custom-basketball-jerseys-melbourne', '/custom-basketball-jerseys-melbourne/'],
  ['/blog/custom-basketball-jerseys-melbourne/', '/custom-basketball-jerseys-melbourne/'],
  ['/blog/custom-basketball-uniforms-for-schools', '/custom-basketball-uniforms-for-schools/'],
  ['/blog/custom-basketball-uniforms-for-schools/', '/custom-basketball-uniforms-for-schools/'],
  ['/blog/custom-soccer-kits-london', '/custom-soccer-kits-london/'],
  ['/blog/custom-soccer-kits-london/', '/custom-soccer-kits-london/'],
  ['/blog/custom-soccer-uniforms-for-academies', '/custom-soccer-uniforms-for-academies/'],
  ['/blog/custom-soccer-uniforms-for-academies/', '/custom-soccer-uniforms-for-academies/'],
  ['/blog/custom-teamwear-new-york', '/custom-teamwear-new-york/'],
  ['/blog/custom-teamwear-new-york/', '/custom-teamwear-new-york/'],
  ['/blog/custom-volleyball-uniforms-for-schools', '/custom-volleyball-uniforms-for-schools/'],
  ['/blog/custom-volleyball-uniforms-for-schools/', '/custom-volleyball-uniforms-for-schools/'],
  ['/blog/how-sublimation-printing-works-for-teamwear', '/how-sublimation-printing-works-for-teamwear/'],
  ['/blog/how-sublimation-printing-works-for-teamwear/', '/how-sublimation-printing-works-for-teamwear/'],
  ['/blog/how-to-choose-a-teamwear-manufacturer', '/how-to-choose-a-teamwear-manufacturer/'],
  ['/blog/how-to-choose-a-teamwear-manufacturer/', '/how-to-choose-a-teamwear-manufacturer/'],
  ['/blog/oem-baseball-apparel-manufacturer', '/oem-baseball-apparel-manufacturer/'],
  ['/blog/oem-baseball-apparel-manufacturer/', '/oem-baseball-apparel-manufacturer/'],
  ['/blog/oem-basketball-apparel-manufacturer', '/oem-basketball-apparel-manufacturer/'],
  ['/blog/oem-basketball-apparel-manufacturer/', '/oem-basketball-apparel-manufacturer/'],
  ['/blog/oem-soccer-apparel-manufacturer', '/oem-soccer-apparel-manufacturer/'],
  ['/blog/oem-soccer-apparel-manufacturer/', '/oem-soccer-apparel-manufacturer/'],
  ['/blog/oem-volleyball-apparel-manufacturer', '/oem-volleyball-apparel-manufacturer/'],
  ['/blog/oem-volleyball-apparel-manufacturer/', '/oem-volleyball-apparel-manufacturer/'],
  ['/blog/oem-vs-odm-sportswear', '/oem-vs-odm-sportswear/'],
  ['/blog/oem-vs-odm-sportswear/', '/oem-vs-odm-sportswear/'],
  ['/blog/soccer-jersey-buying-guide', '/soccer-jersey-buying-guide/'],
  ['/blog/soccer-jersey-buying-guide/', '/soccer-jersey-buying-guide/'],
  ['/blog/soccer-jersey-supplier-australia', '/soccer-jersey-supplier-australia/'],
  ['/blog/soccer-jersey-supplier-australia/', '/soccer-jersey-supplier-australia/'],
  ['/blog/soccer-teamwear-supplier-uk', '/soccer-teamwear-supplier-uk/'],
  ['/blog/soccer-teamwear-supplier-uk/', '/soccer-teamwear-supplier-uk/'],
  ['/blog/soccer-teamwear-supplier-usa', '/soccer-teamwear-supplier-usa/'],
  ['/blog/soccer-teamwear-supplier-usa/', '/soccer-teamwear-supplier-usa/'],
  ['/guides/how-to-choose-a-custom-soccer-kit-manufacturer', '/how-to-choose-a-teamwear-manufacturer/'],
  ['/guides/how-to-choose-a-custom-soccer-kit-manufacturer/', '/how-to-choose-a-teamwear-manufacturer/'],
  ['/guides/how-to-order-custom-basketball-uniforms-for-your-team', '/guides/how-to-order-custom-basketball-uniforms/'],
  ['/guides/how-to-order-custom-basketball-uniforms-for-your-team/', '/guides/how-to-order-custom-basketball-uniforms/'],
  ['/guides/moq-1-custom-teamwear-how-it-works', '/resources/custom-teamwear-moq-production-time/'],
  ['/guides/moq-1-custom-teamwear-how-it-works/', '/resources/custom-teamwear-moq-production-time/'],
  ['/guides/sublimation-vs-screen-printing-for-custom-teamwear', '/printing-guide/'],
  ['/guides/sublimation-vs-screen-printing-for-custom-teamwear/', '/printing-guide/'],
  ['/how-to-order-custom-basketball-uniforms', '/guides/how-to-order-custom-basketball-uniforms/'],
  ['/how-to-order-custom-basketball-uniforms/', '/guides/how-to-order-custom-basketball-uniforms/'],
  ['/products/soccer-jerseys-goalkeeper-kits', '/products/soccer-jerseys/'],
  ['/products/soccer-jerseys-goalkeeper-kits/', '/products/soccer-jerseys/'],
])

test('every retired commercial route has exactly one approved HTTP 301 destination', () => {
  const rules = parseRedirects(readFileSync('public/_redirects', 'utf8'))
  const sources = rules.map((rule) => rule.sourcePath)
  assert.equal(new Set(sources).size, sources.length, 'Redirect sources must be unique.')

  for (const [source, destination] of expected) {
    const matches = rules.filter((rule) => rule.sourcePath === source)
    assert.equal(matches.length, 1, `${source} must have exactly one redirect.`)
    assert.deepEqual(matches[0], {sourcePath: source, destinationPath: destination, redirectType: 301, source: 'base'})
  }
})

test('retired routes cannot also render App Router 200 pages', () => {
  for (const source of expected.keys()) {
    const routeFile = `app/${source.replace(/^\//, '').replace(/\/$/, '')}/page.tsx`
    assert.equal(existsSync(routeFile), false, `${source} still has a competing App Router page.`)
  }
  assert.doesNotMatch(
    readFileSync('lib/pseo.ts', 'utf8'),
    /slug:\s*["']custom-sports-apparel-distributor["']/,
    'The retired distributor slug must not remain in the dynamic PSEO route inventory.',
  )
  assert.equal(existsSync('components/CategoryRedirect.tsx'), false, 'The client redirect component must be removed.')
})

test('the Soccer Product Range link points to the maintained commercial owner', () => {
  const guides = readFileSync('lib/week3-guides.ts', 'utf8')
  assert.match(guides, /label:\s*'Soccer Product Range',\s*href:\s*'\/products\/soccer-jerseys\/'/)
  assert.doesNotMatch(guides, /\/products\/soccer-jerseys-1\//)
})
