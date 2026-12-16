import {execFileSync} from 'child_process'
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, readdirSync} from 'fs'
import {basename, extname, join, relative} from 'path'
import {fileURLToPath} from 'url'
import {canPublishProductionAsset} from '../lib/real-production/policy.ts'
import type {RealProductionAsset, RealProductionManifest} from '../lib/real-production/types.ts'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const REAL_MANIFEST_PATH = 'content/real-production/manifest/assets.json'
const REAL_PUBLIC_ROOT = 'public/real-production'
const REAL_PUBLIC_PREFIX = 'public/real-production/'
const REAL_PUBLIC_PATH_PREFIX = '/real-production/'
const VISUAL_MANIFEST_PATH = 'content/product-visualization/assets.json'
const VISUAL_PUBLIC_ROOT = 'public/product-visualization'
const VISUAL_PUBLIC_PREFIX = 'public/product-visualization/'
const CLUB_PUBLIC_PREFIX = 'public/club-kit-reference/'
const FABRIC_PUBLIC_PREFIX = 'public/fabric-library/'
const APPROVED_HOMEPAGE_POSTER = 'public/images/poxiol-teamwear-range-banner-2x1.webp'
const RELEASE_ASSET_ALLOWLIST = 'content/release/asset-allowlist.json'
const BRAND_ICON_ALLOWLIST = 'content/release/brand-icon-allowlist.json'
const BRAND_ICON_PATHS = new Set([
  'public/favicon.ico',
  'public/favicon-48.png',
  'public/favicon-192.png',
  'public/favicon-512.png',
  'public/apple-touch-icon.png',
])
const ALLOWED_EXTENSION = '.webp'
const ALLOWED_STATUSES = new Set([
  'VERIFIED_POXIOL',
  'VERIFIED_BUYER_AUTHORIZED',
  'PRODUCT_ONLY_VERIFIED',
])
const REQUIRED_VISUAL_PROHIBITIONS = [
  'real production proof',
  'real factory proof',
  'real QC proof',
  'real customer project proof',
]

type ProductVisualizationRecord = {
  assetId: string
  publicFile: string
  packagePath: string
  classification: string
  generatedByAI: boolean
  thirdPartyLogoAudit: string
  prohibitedUse: string[]
  recommendedPages: string[]
  alt: string
  caption: string
}

const normalizeRepoPath = (value: string): string => value.replaceAll('\\', '/').replace(/^\.\//, '')
const repoPathFromPublicPath = (publicPath: string): string => `public${publicPath}`

function listPublicFiles(root: string, publicRoot: string): string[] {
  const directory = join(root, ...publicRoot.split('/'))
  if (!existsSync(directory)) return []

  const files: string[] = []
  const visit = (current: string) => {
    for (const entry of readdirSync(current, {withFileTypes: true})) {
      const fullPath = join(current, entry.name)
      if (entry.isDirectory()) visit(fullPath)
      if (entry.isFile() && entry.name !== '.gitkeep') files.push(normalizeRepoPath(relative(root, fullPath)))
    }
  }
  visit(directory)
  return files.sort()
}

export function getBinaryChanges(root: string, diffSpec = 'origin/main...HEAD'): string[] {
  const output = execFileSync(
    'git',
    ['diff', '--numstat', '--no-renames', diffSpec],
    {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']},
  ).trim()

  if (!output) return []
  return Array.from(new Set(output.split(/\r?\n/).flatMap((line) => {
    const parts = line.split('\t')
    if (parts.length < 3 || (parts[0] !== '-' && parts[1] !== '-')) return []
    return [normalizeRepoPath(parts.slice(2).join('\t'))]
  }))).sort()
}

function auditRealProduction(root: string, changedPaths: string[]) {
  if (!changedPaths.length) return {approved: 0, errors: [] as string[]}
  const errors: string[] = []
  const manifestFile = join(root, ...REAL_MANIFEST_PATH.split('/'))
  let manifest: RealProductionManifest | null = null

  try {
    manifest = JSON.parse(readFileSync(manifestFile, 'utf8')) as RealProductionManifest
    if (!manifest || !Array.isArray(manifest.assets)) throw new Error('assets must be an array')
  } catch {
    errors.push(`Manifest unavailable or invalid: ${REAL_MANIFEST_PATH}`)
  }

  const assets = manifest?.assets ?? []
  const assetsByPublicPath = new Map<string, RealProductionAsset[]>()
  const assetIds = new Set<string>()

  for (const asset of assets) {
    const publicPath = typeof asset.publicPath === 'string' ? asset.publicPath : ''
    const repoPath = normalizeRepoPath(repoPathFromPublicPath(publicPath))
    const records = assetsByPublicPath.get(repoPath) ?? []
    records.push(asset)
    assetsByPublicPath.set(repoPath, records)

    if (!asset.assetId || assetIds.has(asset.assetId)) errors.push(`Manifest assetId must be unique: ${asset.assetId || '(missing)'}`)
    assetIds.add(asset.assetId)
    if (!publicPath.startsWith(REAL_PUBLIC_PATH_PREFIX) || extname(publicPath) !== ALLOWED_EXTENSION) errors.push(`Manifest publicPath is outside the approved WebP allowlist: ${publicPath || '(missing)'}`)
    if (!asset.sourceId?.trim()) errors.push(`Manifest sourceId is missing for: ${publicPath || asset.assetId || '(unknown asset)'}`)
    if (asset.filename !== basename(publicPath)) errors.push(`Manifest filename/publicPath mismatch: ${publicPath || asset.assetId || '(unknown asset)'}`)
    if (!ALLOWED_STATUSES.has(asset.verificationStatus)) errors.push(`Disallowed verificationStatus for: ${publicPath || asset.assetId || '(unknown asset)'}`)
    if (!canPublishProductionAsset(asset)) errors.push(`canPublishProductionAsset() rejected: ${publicPath || asset.assetId || '(unknown asset)'}`)
  }

  for (const [repoPath, records] of assetsByPublicPath) {
    if (records.length !== 1) errors.push(`Manifest public asset path must map to exactly one record: ${repoPath}`)
  }

  const publicFiles = listPublicFiles(root, REAL_PUBLIC_ROOT)
  for (const repoPath of publicFiles) {
    if (!repoPath.startsWith(REAL_PUBLIC_PREFIX) || extname(repoPath) !== ALLOWED_EXTENSION) {
      errors.push(`Unapproved file type in real-production directory: ${repoPath}`)
    } else if ((assetsByPublicPath.get(repoPath) ?? []).length !== 1) {
      errors.push(`Public real-production WebP is not registered exactly once: ${repoPath}`)
    }
  }
  for (const repoPath of assetsByPublicPath.keys()) {
    if (!publicFiles.includes(repoPath)) errors.push(`Manifest public asset is missing from disk: ${repoPath}`)
  }

  let approved = 0
  for (const repoPath of changedPaths) {
    if (extname(repoPath) !== ALLOWED_EXTENSION) {
      errors.push(`Binary extension is not approved: ${repoPath}`)
      continue
    }
    const records = assetsByPublicPath.get(repoPath) ?? []
    if (records.length !== 1) errors.push(`Changed WebP is not registered exactly once: ${repoPath}`)
    else if (!existsSync(join(root, ...repoPath.split('/')))) errors.push(`Changed WebP is missing from disk: ${repoPath}`)
    else if (!ALLOWED_STATUSES.has(records[0].verificationStatus) || !canPublishProductionAsset(records[0])) errors.push(`Changed WebP is not publishable: ${repoPath}`)
    else approved++
  }
  return {approved, errors}
}

function auditProductVisualizations(root: string, changedPaths: string[]) {
  if (!changedPaths.length) return {approved: 0, errors: [] as string[]}
  const errors: string[] = []
  const manifestFile = join(root, ...VISUAL_MANIFEST_PATH.split('/'))
  let assets: ProductVisualizationRecord[] = []

  try {
    const parsed = JSON.parse(readFileSync(manifestFile, 'utf8')) as unknown
    if (!Array.isArray(parsed)) throw new Error('manifest must be an array')
    assets = parsed as ProductVisualizationRecord[]
  } catch {
    errors.push(`Manifest unavailable or invalid: ${VISUAL_MANIFEST_PATH}`)
  }

  const assetsByRepoPath = new Map<string, ProductVisualizationRecord[]>()
  const assetIds = new Set<string>()
  for (const asset of assets) {
    const repoPath = `${VISUAL_PUBLIC_PREFIX}${asset.publicFile || ''}`
    const records = assetsByRepoPath.get(repoPath) ?? []
    records.push(asset)
    assetsByRepoPath.set(repoPath, records)

    if (!asset.assetId || assetIds.has(asset.assetId)) errors.push(`Visualization assetId must be unique: ${asset.assetId || '(missing)'}`)
    assetIds.add(asset.assetId)
    if (asset.classification !== 'PRODUCT_VISUALIZATION') errors.push(`Visualization classification is invalid: ${asset.assetId || '(missing)'}`)
    if (asset.generatedByAI !== true) errors.push(`Visualization generation record is invalid: ${asset.assetId || '(missing)'}`)
    if (asset.thirdPartyLogoAudit !== 'PASS_MANUAL_VISUAL_REVIEW') errors.push(`Visualization logo audit is invalid: ${asset.assetId || '(missing)'}`)
    if (!asset.publicFile || extname(asset.publicFile) !== ALLOWED_EXTENSION || basename(asset.publicFile) !== asset.publicFile) errors.push(`Visualization publicFile is invalid: ${asset.publicFile || '(missing)'}`)
    if (!asset.packagePath?.endsWith(`/${asset.publicFile}`)) errors.push(`Visualization packagePath/publicFile mismatch: ${asset.assetId || '(missing)'}`)
    if (!asset.alt?.trim() || !asset.caption?.trim() || !asset.recommendedPages?.length) errors.push(`Visualization metadata is incomplete: ${asset.assetId || '(missing)'}`)
    if (!Array.isArray(asset.prohibitedUse) || REQUIRED_VISUAL_PROHIBITIONS.some((label) => !asset.prohibitedUse.includes(label))) errors.push(`Visualization proof prohibitions are incomplete: ${asset.assetId || '(missing)'}`)
  }

  for (const [repoPath, records] of assetsByRepoPath) {
    if (records.length !== 1) errors.push(`Visualization public asset path must map to exactly one record: ${repoPath}`)
  }

  const publicFiles = listPublicFiles(root, VISUAL_PUBLIC_ROOT)
  for (const repoPath of publicFiles) {
    if (!repoPath.startsWith(VISUAL_PUBLIC_PREFIX) || extname(repoPath) !== ALLOWED_EXTENSION) errors.push(`Unapproved file type in product-visualization directory: ${repoPath}`)
    else if ((assetsByRepoPath.get(repoPath) ?? []).length !== 1) errors.push(`Public product visualization is not registered exactly once: ${repoPath}`)
  }
  for (const repoPath of assetsByRepoPath.keys()) {
    if (!publicFiles.includes(repoPath)) errors.push(`Visualization manifest asset is missing from disk: ${repoPath}`)
  }

  let approved = 0
  for (const repoPath of changedPaths) {
    if (extname(repoPath) !== ALLOWED_EXTENSION) errors.push(`Binary extension is not approved: ${repoPath}`)
    else if ((assetsByRepoPath.get(repoPath) ?? []).length !== 1) errors.push(`Changed product visualization is not registered exactly once: ${repoPath}`)
    else if (!existsSync(join(root, ...repoPath.split('/')))) errors.push(`Changed product visualization is missing from disk: ${repoPath}`)
    else approved++
  }
  return {approved, errors}
}

// Exact removals from the historical nine-file approval. Never admit a replacement at these URLs.
const retiredClubArt = new Set([
  'public/club-kit-reference/01-kit-range.png',
  'public/club-kit-reference/04-customisation.png',
  'public/club-kit-reference/08-workflow-v2.png',
])

function auditClubKitReferences(root: string, changedPaths: string[]) {
  if (!changedPaths.length) return {approved: 0, errors: [] as string[]}
  const errors: string[] = []
  let approved = 0
  try {
    const manifest = JSON.parse(readFileSync(join(root, 'content/club-kit-reference/assets.json'), 'utf8'))
    if (manifest.approvedBy !== 'Owner' || !manifest.approvedAt || manifest.page !== '/products/soccer-jerseys/') throw new Error('Club reference approval is missing')
    if (!Array.isArray(manifest.assets) || manifest.assets.length !== 9) throw new Error('Expected nine approved club reference assets')
    const records = new Map<string, string>()
    for (const asset of manifest.assets) {
      const repoPath = `public${asset.src}`
      if (!/^\/club-kit-reference\/[a-z0-9-]+\.png$/.test(asset.src) || records.has(repoPath)) throw new Error('Invalid or duplicate club reference path')
      if (!['original-reference', 'product-illustration'].includes(asset.kind) || !asset.caption || !asset.alt) throw new Error('Club reference classification/disclosure missing')
      if (!/^[a-f0-9]{64}$/.test(asset.sha256)) throw new Error('Club reference digest missing')
      if (retiredClubArt.has(repoPath)) {
        if (existsSync(join(root, repoPath))) throw new Error(`Retired club illustration restored: ${repoPath}`)
        continue
      }
      const actual = createHash('sha256').update(readFileSync(join(root, repoPath))).digest('hex')
      if (actual !== asset.sha256) throw new Error(`Club reference digest mismatch: ${repoPath}`)
      records.set(repoPath, actual)
    }
    if (records.size !== 6 || ![...retiredClubArt].every(path => manifest.assets.some((a: {src: string}) => 'public'+a.src === path))) {
      throw new Error('Club kit reference inventory changed')
    }
    // The edited illustration has a distinct URL and fingerprint. The original stays withdrawn.
    const kit = JSON.parse(readFileSync(join(root, 'content/club-kit-reference/kit-range-revision.json'), 'utf8'))
    if (kit.topic !== '01' || kit.kind !== 'product-illustration' || kit.src !== '/club-kit-reference/01-kit-range-plain-shoulders.png' ||
        kit.derivedFromSha256 !== manifest.assets[0].sha256 || kit.sha256 !== 'd5b9fdd7e65a62f19504bab4f41e6992513dc81c5c630078965971ea58ce81c5') {
      throw new Error('Unexpected club kit revision')
    }
    const kitPath = 'public' + kit.src
    if (createHash('sha256').update(readFileSync(join(root, kitPath))).digest('hex') !== kit.sha256) {
      throw new Error('Club kit revision digest mismatch')
    }
    records.set(kitPath, kit.sha256)
    for (const path of listPublicFiles(root, 'public/club-kit-reference')) {
      if (!records.has(path)) errors.push(`Unregistered club reference: ${path}`)
    }
    for (const path of changedPaths) {
      if (records.has(path) || retiredClubArt.has(path)) approved++
      else errors.push(`Unapproved club reference: ${path}`)
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Club reference manifest invalid')
  }
  return {approved, errors}
}

function auditFabricReferences(root: string, changedPaths: string[]) {
  if (!changedPaths.length) return {approved: 0, errors: [] as string[]}
  const errors: string[] = []
  let approved = 0
  try {
    const manifest = JSON.parse(readFileSync(join(root, 'content/fabric-library/assets.json'), 'utf8'))
    if (manifest.approvedBy !== 'Owner' || !manifest.approvedAt || manifest.page !== '/customization/fabric-options/') throw new Error('Fabric library approval is missing')
    if (!Array.isArray(manifest.assets) || manifest.assets.length !== 29) throw new Error('Expected 29 approved fabric originals')
    const records = new Set<string>()
    for (const [index, asset] of manifest.assets.entries()) {
      const expected = `/fabric-library/px-f${String(index + 1).padStart(3, '0')}-original.jpg`
      const repoPath = `public${asset.src}`
      if (asset.src !== expected || asset.id !== index + 1 || records.has(repoPath)) throw new Error('Invalid fabric reference path or order')
      if (asset.kind !== 'original-fabric-photograph' || !asset.title || !asset.alt) throw new Error('Fabric reference metadata missing')
      if (!/^[a-f0-9]{64}$/.test(asset.sha256)) throw new Error('Fabric original digest missing')
      const actual = createHash('sha256').update(readFileSync(join(root, repoPath))).digest('hex')
      if (actual !== asset.sha256) throw new Error(`Fabric original digest mismatch: ${repoPath}`)
      records.add(repoPath)
    }
    for (const path of listPublicFiles(root, 'public/fabric-library')) {
      if (!records.has(path)) errors.push(`Unregistered fabric reference: ${path}`)
    }
    for (const path of changedPaths) {
      if (records.has(path)) approved++
      else errors.push(`Unapproved fabric reference: ${path}`)
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Fabric reference manifest invalid')
  }
  return {approved, errors}
}

function auditHomepagePoster(root: string, changedPaths: string[]) {
  if (!changedPaths.length) return {approved: 0, errors: [] as string[]}
  const errors: string[] = []
  try {
    const records = JSON.parse(readFileSync(join(root, RELEASE_ASSET_ALLOWLIST), 'utf8')) as Array<Record<string, unknown>>
    const matches = records.filter((record) => record.path === `/${APPROVED_HOMEPAGE_POSTER.slice('public/'.length)}`)
    if (matches.length !== 1) throw new Error(`Homepage poster must have exactly one release asset record: ${APPROVED_HOMEPAGE_POSTER}`)
    const record = matches[0]
    if (record.assetId !== 'ILL-TEAMWEAR-003-MOBILE' || record.classification !== 'ILLUSTRATION_NON_PROOF' ||
        record.allowedUse !== 'teamwear-illustration' || record.reviewSource !== 'OWNER-APPROVED-2026-10-21-PAGESPEED-REENCODE' ||
        record.thirdPartyMarkReview !== 'PASS' || record.poxiolMarkReview !== 'PASS_RETAINED' ||
        typeof record.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(record.sha256)) {
      throw new Error(`Homepage poster release asset approval is invalid: ${APPROVED_HOMEPAGE_POSTER}`)
    }
    const actual = createHash('sha256').update(readFileSync(join(root, APPROVED_HOMEPAGE_POSTER))).digest('hex')
    if (actual !== record.sha256) throw new Error(`Homepage poster digest mismatch: ${APPROVED_HOMEPAGE_POSTER}`)
    return {approved: 1, errors}
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Homepage poster approval invalid')
    return {approved: 0, errors}
  }
}

function auditBrandIcons(root: string, changedPaths: string[]) {
  if (!changedPaths.length) return {approved: 0, errors: [] as string[]}
  const errors: string[] = []
  let approved = 0
  try {
    const records = JSON.parse(readFileSync(join(root, BRAND_ICON_ALLOWLIST), 'utf8')) as Array<Record<string, unknown>>
    for (const repoPath of changedPaths) {
      const publicPath = `/${repoPath.slice('public/'.length)}`
      const matches = records.filter((record) => record.path === publicPath)
      if (matches.length !== 1) {
        errors.push(`Brand icon must have exactly one release asset record: ${repoPath}`)
        continue
      }
      const record = matches[0]
      if (record.classification !== 'BRAND_ASSET' ||
          !['browser-favicon', 'web-manifest-icon', 'apple-touch-icon'].includes(String(record.allowedUse)) ||
          record.reviewSource !== 'OWNER-APPROVED-SEO-APPROVAL-046' ||
          record.thirdPartyMarkReview !== 'PASS' || record.poxiolMarkReview !== 'PASS_RETAINED' ||
          typeof record.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(record.sha256)) {
        errors.push(`Brand icon release approval is invalid: ${repoPath}`)
        continue
      }
      const actual = createHash('sha256').update(readFileSync(join(root, repoPath))).digest('hex')
      if (actual !== record.sha256) errors.push(`Brand icon digest mismatch: ${repoPath}`)
      else approved++
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Brand icon release approval invalid')
  }
  return {approved, errors}
}

export function auditBinaryAllowlist(root: string, binaryPaths: string[]) {
  const changedBinaryPaths = Array.from(new Set(binaryPaths.map(normalizeRepoPath))).sort()
  if (!changedBinaryPaths.length) return {passed: true, binaryChangeCount: 0, approvedBinaryChangeCount: 0, errors: [] as string[]}

  const realPaths = changedBinaryPaths.filter((path) => path.startsWith(REAL_PUBLIC_PREFIX))
  const visualPaths = changedBinaryPaths.filter((path) => path.startsWith(VISUAL_PUBLIC_PREFIX))
  const clubPaths = changedBinaryPaths.filter((path) => path.startsWith(CLUB_PUBLIC_PREFIX))
  const fabricPaths = changedBinaryPaths.filter((path) => path.startsWith(FABRIC_PUBLIC_PREFIX))
  const posterPaths = changedBinaryPaths.filter((path) => path === APPROVED_HOMEPAGE_POSTER)
  const brandPaths = changedBinaryPaths.filter((path) => BRAND_ICON_PATHS.has(path))
  const outsidePaths = changedBinaryPaths.filter((path) => !path.startsWith(REAL_PUBLIC_PREFIX) && !path.startsWith(VISUAL_PUBLIC_PREFIX) && !path.startsWith(CLUB_PUBLIC_PREFIX) && !path.startsWith(FABRIC_PUBLIC_PREFIX) && path !== APPROVED_HOMEPAGE_POSTER && !BRAND_ICON_PATHS.has(path))
  const real = auditRealProduction(root, realPaths)
  const visual = auditProductVisualizations(root, visualPaths)
  const club = auditClubKitReferences(root, clubPaths)
  const fabric = auditFabricReferences(root, fabricPaths)
  const poster = auditHomepagePoster(root, posterPaths)
  const brand = auditBrandIcons(root, brandPaths)
  const errors = [
    ...outsidePaths.map((path) => `Binary change outside approved directories: ${path}`),
    ...real.errors,
    ...visual.errors,
    ...club.errors,
    ...fabric.errors,
    ...poster.errors,
    ...brand.errors,
  ]
  const uniqueErrors = Array.from(new Set(errors)).sort()
  const approvedBinaryChangeCount = real.approved + visual.approved + club.approved + fabric.approved + poster.approved + brand.approved
  return {
    passed: uniqueErrors.length === 0 && approvedBinaryChangeCount === changedBinaryPaths.length,
    binaryChangeCount: changedBinaryPaths.length,
    approvedBinaryChangeCount,
    errors: uniqueErrors,
  }
}

function runCli() {
  const rootArgIndex = process.argv.indexOf('--root')
  const diffArgIndex = process.argv.indexOf('--diff')
  const root = rootArgIndex >= 0 ? process.argv[rootArgIndex + 1] : ROOT
  const diffSpec = diffArgIndex >= 0 ? process.argv[diffArgIndex + 1] : 'origin/main...HEAD'
  const result = auditBinaryAllowlist(root, getBinaryChanges(root, diffSpec))

  if (process.argv.includes('--json')) process.stdout.write(JSON.stringify(result))
  else if (result.passed) console.log(`CMS binary allowlist passed (${result.approvedBinaryChangeCount}/${result.binaryChangeCount} approved binary changes)`)
  else {
    console.error('CMS binary allowlist FAILED')
    result.errors.forEach((error) => console.error(`- ${error}`))
  }
  process.exitCode = result.passed ? 0 : 1
}

if (normalizeRepoPath(process.argv[1] || '') === normalizeRepoPath(fileURLToPath(import.meta.url))) runCli()
