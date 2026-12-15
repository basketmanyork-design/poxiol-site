/** Exclude shared chrome and executable markup before inspecting page FAQs. */
export function pageContentHtml(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, '');
}

// Only procurement tool controls are excluded. All other details, including
// unexpected questions anywhere in the page content, remain under FAQ checks.
export function conversionFaqHtml(html) {
  return pageContentHtml(html).replace(/<section\b[^>]*\bid="buyer-worksheet"[^>]*>[\s\S]*?<\/section>/gi,
    section => section.replace(/<details\b[^>]*\bid="(?:supplier-sheet|roster-check)"[^>]*>[\s\S]*?<\/details>/gi, ''))
}
