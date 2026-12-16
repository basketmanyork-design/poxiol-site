export const SAMPLE_ORGANIZATION_TYPES = [
  'Team',
  'School',
  'Club',
  'League',
  'Sports Brand',
  'Distributor',
  'Reseller',
  'Other Business',
] as const

export type SampleOrganizationType = (typeof SAMPLE_ORGANIZATION_TYPES)[number]

export type SampleQualificationFields = {
  organizationName: string
  organizationType: SampleOrganizationType | ''
  organizationUrl: string
  deliveryCountry: string
  deliveryState: string
  deliveryCity: string
  internationalShippingConsent: boolean
  businessUseConfirmation: boolean
  quantity: string
  artworkProvided?: boolean
}

// These are review-form requirements. Shipping is still checked by the team.
export function sampleRegionRequired(country: string): boolean {
  return ['US', 'CA', 'AU'].includes(country)
}

export function normalizeSampleOrganizationUrl(value: string): string {
  const trimmed = value.trim()
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed
  if (!trimmed || candidate.length > 500 || /[\s\\\u0000-\u001f\u007f]/.test(candidate)) return ''
  const authority = candidate.split('://')[1]?.split(/[/?#]/)[0]
  if (!authority || /[@%]/.test(authority) || authority.endsWith(':')) return ''
  try {
    const {hostname, username, password} = new URL(candidate)
    const labels = hostname.split('.')
    if (username || password || hostname.length > 253 || labels.length < 2 ||
        !/^(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/.test(labels.at(-1)!) ||
        !labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return ''
    return candidate
  } catch {
    return ''
  }
}

export function validateSampleQualification(fields: SampleQualificationFields): Record<string, string> {
  const errors: Record<string, string> = {}
  const organizationName = fields.organizationName.trim()
  if (!organizationName || organizationName.length > 120) errors.company = 'Enter your organization name.'
  if (!SAMPLE_ORGANIZATION_TYPES.includes(fields.organizationType as SampleOrganizationType)) errors.organizationType = 'Choose your organization type.'
  if (!normalizeSampleOrganizationUrl(fields.organizationUrl)) errors.organizationUrl = 'Enter a website such as club.example or a link to your public profile.'
  const deliveryState = fields.deliveryState.trim()
  const deliveryCity = fields.deliveryCity.trim()
  if ((sampleRegionRequired(fields.deliveryCountry) && !deliveryState) || deliveryState.length > 120) errors.deliveryState = 'Enter the delivery state or region.'
  if (!deliveryCity || deliveryCity.length > 120) errors.deliveryCity = 'Enter the delivery city.'
  if (!fields.internationalShippingConsent) errors.internationalShippingConsent = 'Confirm that international shipping charges apply to the applicant.'
  if (!fields.businessUseConfirmation) errors.businessUseConfirmation = 'Confirm this sample is for an organization or business use, not a personal single-piece retail order.'
  return errors
}

export function sampleQualificationOutcome(fields: SampleQualificationFields): 'REVIEW_REQUIRED' | 'INCOMPLETE' {
  return Object.keys(validateSampleQualification(fields)).length === 0 ? 'REVIEW_REQUIRED' : 'INCOMPLETE'
}
