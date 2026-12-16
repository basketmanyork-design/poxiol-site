import assert from 'node:assert/strict'
import {test} from 'node:test'

import {createProcurementFormData, PRODUCT_OPTIONS, type ProcurementFields} from '../lib/procurement-inquiry.ts'
import {contextFromPage} from '../lib/inquiry-context.ts'
import {factoryQuestions} from '../lib/factory-review.ts'
import {sampleRequirementsLink} from '../lib/sample-requirements.ts'
import {
  SAMPLE_ORGANIZATION_TYPES,
  normalizeSampleOrganizationUrl,
  sampleQualificationOutcome,
  validateSampleQualification,
  type SampleQualificationFields,
} from '../lib/v8/sample-qualification.ts'

const validClubRequest: SampleQualificationFields = {
  organizationName: 'Northside Youth Club',
  organizationType: 'Club',
  organizationUrl: 'https://northside.example/teams',
  deliveryCountry: 'US',
  deliveryState: 'California',
  deliveryCity: 'San Diego',
  internationalShippingConsent: true,
  businessUseConfirmation: true,
  quantity: '1',
  artworkProvided: false,
}

test('sample questions keep the current catalogue item and preserve a private, copyable product list', () => {
  for (const product of PRODUCT_OPTIONS.filter(value => value !== 'Other')) {
    const {href,list} = sampleRequirementsLink([
      {product, quantity:'1', unit:'pieces', sampleStyle:'sensitive reference'},
      {product:'Other garment', quantity:'3', unit:'sets'},
    ])
    const url = new URL(href, 'https://www.poxiol.com')
    assert.equal(url.pathname, '/contact/')
    assert.equal(url.hash, '#contact-form')
    assert.deepEqual(Object.fromEntries(url.searchParams), {product, source:'/sample-order/'})
    const context = contextFromPage(url.pathname, url.search)
    assert.equal(context.product, product)
    assert.equal(context.source, '/sample-order/')
    assert.match(factoryQuestions(context.source, context.review || ''), /sample review.*international shipping/)
    assert.equal(list, product + ' · 1 piece\nOther garment · 3 sets')
  }
})

test('a sample question never places a typed product, reference or contact in a link', () => {
  for (const product of ['Other', '', 'buyer@example.invalid', '+12125550100', 'Soccer Uniforms&contact=Test']) {
    const {href} = sampleRequirementsLink([{product, quantity:'1', unit:'sets', sampleStyle:'private'}])
    assert.equal(href, '/contact/?source=%2Fsample-order%2F#contact-form')
  }
})

test('a one-piece club sample request proceeds to manual review without a quantity minimum or artwork requirement', () => {
  assert.deepEqual(validateSampleQualification(validClubRequest), {})
  assert.equal(sampleQualificationOutcome(validClubRequest), 'REVIEW_REQUIRED')
})

test('organization identity and supported organization type are required', () => {
  assert.deepEqual(validateSampleQualification({...validClubRequest, organizationName: '', organizationType: ''}), {
    company: 'Enter your organization name.',
    organizationType: 'Choose your organization type.',
  })
  assert.deepEqual(SAMPLE_ORGANIZATION_TYPES, ['Team', 'School', 'Club', 'League', 'Sports Brand', 'Distributor', 'Reseller', 'Other Business'])
})

test('personal single-piece use never becomes qualified in the public form', () => {
  const fields = {...validClubRequest, businessUseConfirmation: false}
  assert.deepEqual(validateSampleQualification(fields), {
    businessUseConfirmation: 'Confirm this sample is for an organization or business use, not a personal single-piece retail order.',
  })
  assert.equal(sampleQualificationOutcome(fields), 'INCOMPLETE')
})

test('the applicant must accept international shipping charges', () => {
  assert.deepEqual(validateSampleQualification({...validClubRequest, internationalShippingConsent: false}), {
    internationalShippingConsent: 'Confirm that international shipping charges apply to the applicant.',
  })
})

test('a club domain and a public profile work with or without a scheme', () => {
  for (const [input, expected] of [
    [' northside.example ', 'https://northside.example'],
    ['profiles.example/@northside?team=junior', 'https://profiles.example/@northside?team=junior'],
    ['https://profiles.example/club', 'https://profiles.example/club'],
    ['http://northside.example', 'http://northside.example'],
    ['球队.example', 'https://球队.example'],
  ]) {
    assert.equal(normalizeSampleOrganizationUrl(input), expected)
    assert.equal(sampleQualificationOutcome({...validClubRequest, organizationUrl: input}), 'REVIEW_REQUIRED')
  }
})

test('invalid, credentialed and overlong website addresses cannot qualify', () => {
  for (const organizationUrl of ['', 'northside', 'foo..example', '-club.example', 'team-.example',
    'mailto:buyer@example.com', 'javascript:alert(1)', '//club.example', 'ftp://club.example',
    'https:///club.example', 'https://buyer:pass@club.example', 'buyer@club.example', '127.0.0.1',
    'https://club.example\\other', 'club.example/a b', 'club.example/' + 'a'.repeat(485)]) {
    assert.equal(normalizeSampleOrganizationUrl(organizationUrl), '')
    assert.deepEqual(validateSampleQualification({...validClubRequest, organizationUrl}), {
      organizationUrl: 'Enter a website such as club.example or a link to your public profile.',
    })
  }
})

test('region rules follow the destination and never remove the city or shipping checks', () => {
  const noRegion = {...validClubRequest, deliveryState: ''}
  for (const deliveryCountry of ['US', 'CA', 'AU']) {
    assert.equal(sampleQualificationOutcome({...noRegion, deliveryCountry}), 'INCOMPLETE')
  }
  for (const deliveryCountry of ['SG', 'HK', 'GB', 'DE']) {
    const fields = {...noRegion, deliveryCountry}
    assert.equal(sampleQualificationOutcome(fields), 'REVIEW_REQUIRED')
    assert.equal(sampleQualificationOutcome({...fields, deliveryCity: ''}), 'INCOMPLETE')
    assert.equal(sampleQualificationOutcome({...fields, deliveryState: 'a'.repeat(121)}), 'INCOMPLETE')
    assert.equal(sampleQualificationOutcome({...fields, internationalShippingConsent: false}), 'INCOMPLETE')
  }
})

test('United States delivery requires both state and city', () => {
  assert.deepEqual(validateSampleQualification({...validClubRequest, deliveryState: '', deliveryCity: ''}), {
    deliveryState: 'Enter the delivery state or region.',
    deliveryCity: 'Enter the delivery city.',
  })
})

test('non-US delivery accepts a bounded region and city', () => {
  assert.deepEqual(validateSampleQualification({
    ...validClubRequest,
    deliveryCountry: 'CA',
    deliveryState: 'Ontario',
    deliveryCity: 'Toronto',
    quantity: '1',
  }), {})
})

test('sample serialization emits review-required fields without inventing qualification or requiring artwork', () => {
  const fields: ProcurementFields = {
    fullName: 'Buyer Name',
    buyerRole: 'Team / School / Club',
    company: validClubRequest.organizationName,
    email: 'buyer@example.com',
    whatsapp: '',
    products: [{product: 'Basketball Uniforms', quantity: '1', unit: 'sets'}],
    requiredDeliveryDate: '2099-01-01',
    deliveryCountry: validClubRequest.deliveryCountry,
    deliveryPostalCode: '92101',
    postalNotApplicable: false,
    additionalDetails: '',
    organizationType: validClubRequest.organizationType,
    organizationUrl: validClubRequest.organizationUrl,
    deliveryState: validClubRequest.deliveryState,
    deliveryCity: validClubRequest.deliveryCity,
    internationalShippingConsent: true,
    businessUseConfirmation: true,
  }
  const data = createProcurementFormData(fields, {
    intent: 'sample',
    sourcePage: '/sample-order/',
    formType: 'Sample Request Conversion',
    submissionKey: 'sample-test-key',
  })

  assert.deepEqual(Object.fromEntries([
    'organization_type',
    'organization_url',
    'delivery_state',
    'delivery_city',
    'international_shipping_consent',
    'business_use_confirmation',
    'sample_qualification_status',
  ].map((key) => [key, data.get(key)])), {
    organization_type: 'Club',
    organization_url: 'https://northside.example/teams',
    delivery_state: 'California',
    delivery_city: 'San Diego',
    international_shipping_consent: 'accepted',
    business_use_confirmation: 'confirmed',
    sample_qualification_status: 'REVIEW_REQUIRED',
  })
  assert.equal(data.has('project_file_1'), false)
  const profile = createProcurementFormData({
    ...fields, organizationUrl: 'profile.example/club', deliveryCountry: 'SG', deliveryState: '',
  }, {
    intent: 'sample', sourcePage: '/sample-order/', formType: 'Sample Request Conversion',
    submissionKey: 'sample-profile-test',
  })
  assert.equal(profile.get('organization_url'), 'https://profile.example/club')
  assert.equal(profile.get('delivery_state'), '')
  assert.equal(profile.get('sample_qualification_status'), 'REVIEW_REQUIRED')
  assert.deepEqual(JSON.parse(String(data.get('products'))), [{product: 'Basketball Uniforms', quantity: 1, unit: 'sets'}])

  const quoteData = createProcurementFormData(fields, {
    intent: 'quote',
    sourcePage: '/get-quote/',
    formType: 'Get Quote Conversion',
    submissionKey: 'quote-test-key',
  })
  assert.equal(quoteData.has('organization_type'), false)
  assert.equal(quoteData.has('sample_qualification_status'), false)
})
