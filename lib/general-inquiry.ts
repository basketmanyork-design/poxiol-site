import {appendInquiryContext, type InquiryContext} from './inquiry-context.ts'
import {sendProjectInquiry} from './project-inquiry-request.ts'
import {PROJECT_QUANTITY_OPTIONS} from './v8/leads.ts'

export const QUESTION_TOPICS = ['Team order','Distribution & resale','Private label','Repeat orders','Long-term supply'] as const

export type GeneralInquiryFields = {
  topic?: string
  estimatedSets?: string
  message: string
  email: string
  fullName: string
  _gotcha: string
}

export async function submitGeneralInquiry(
  fields: GeneralInquiryFields,
  context: {endpoint: string | undefined; sourcePage: string; submissionId?: string; inquiryContext?: InquiryContext},
  request: typeof fetch = fetch,
) {
  const message = fields.message.trim()
  const email = fields.email.trim()
  const fullName = fields.fullName.trim()
  if (!message) throw new Error('Please enter your question.')
  if (message.length > 5000) throw new Error('Please keep your question within 5,000 characters.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error('Please enter a valid reply email.')
  if (fullName.length > 100) throw new Error('Please keep your name within 100 characters.')
  if (fields._gotcha) throw new Error('Please use email or WhatsApp to contact us.')
  if (!context.endpoint) throw new Error('The inquiry form is not configured. Please use email or WhatsApp below.')

  const body = new FormData()
  for (const [name, value] of Object.entries({
    message, email, fullName, _gotcha: '', intent: 'contact', formType: 'Contact Page CMS',
    inquiryType: 'general-question', sourcePage: context.sourcePage,
  })) body.append(name, value)
  if (context.submissionId && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(context.submissionId)) body.set('submission_key',context.submissionId)
  if (fields.topic && QUESTION_TOPICS.some(topic=>topic===fields.topic)) body.set('project_topic',fields.topic)
  if (fields.estimatedSets && PROJECT_QUANTITY_OPTIONS.some(item=>item.value===fields.estimatedSets)) body.set('estimated_sets',fields.estimatedSets)
  if (context.inquiryContext) appendInquiryContext(body,context.inquiryContext)

  // No project priority is inferred from a question without production details.
  await sendProjectInquiry(context.endpoint, body, request)
}
