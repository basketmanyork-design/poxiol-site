'use client'

import {useState} from 'react'

const points = ['Flat chest width', 'Body length', 'Relaxed waistband']
const fields = ['Target', '± Limit', 'Actual']
const emptyRows = () => points.map(() => ['', '', ''])

// Keep the boundary comparison exact to a hundredth of a centimetre.
function hundredths(value: string) {
  if (!/^(?:\d{1,3}(?:[.,]\d{1,2})?|[.,]\d{1,2})$/.test(value)) return null
  const [whole, fraction = ''] = value.split(/[.,]/)
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
}

export function checkDimension(values: string[]) {
  const [target, limit, actual] = values.map(hundredths)
  if (values.every(v => !v)) return {kind: 'blank', text: 'Not measured'}
  if (values.some((v, i) => v && (hundredths(v) === null || (i !== 1 && hundredths(v) === 0)))) {
    return {kind: 'invalid', text: 'Use positive cm with up to two decimals. The limit may be zero.'}
  }
  if (target === null || limit === null || actual === null) return {kind: 'incomplete', text: 'Complete all three fields.'}
  if (limit >= target) return {kind: 'invalid', text: 'Check the limit. It must be smaller than the target.'}
  const difference = actual - target
  const outside = Math.abs(difference) > limit
  return {
    kind: outside ? 'outside' : 'inside',
    text: (outside ? 'Outside limit' : 'Within limit') + ' · ' + (difference > 0 ? '+' : '') + difference / 100 + ' cm',
  }
}

export function SampleMeasurements() {
  const [rows, setRows] = useState(emptyRows)
  const checks = rows.map(checkDimension)
  const waiting = checks.some(c => c.kind === 'invalid' || c.kind === 'incomplete')
  const count = checks.filter(c => c.kind === 'inside' || c.kind === 'outside').length
  const outside = checks.filter(c => c.kind === 'outside').length

  function download() {
    if (waiting || !count) return
    const copy = [
      'Sample measurements | Buyer working notes',
      'Style ______   Size ______   Sample ID ______   Revision ______   Date ______',
      'Use the same measurement points as the agreed size chart.',
      ...rows.map((row, i) => points[i] + ' | ' + (checks[i].kind === 'blank' ? '' :
        'Target ' + row[0] + ' cm | +/- ' + row[1] + ' cm | Actual ' + row[2] + ' cm | ') + checks[i].text),
      'If a measurement falls outside the agreed limit, remeasure and request a photo with the tape in place.',
      'Artwork revision and print sides checked ______',
      'Garment, bag and carton labels matched ______',
      'Open changes ______   Next review ______',
      'These figures come from the buyer. Sample sign-off is a separate decision.',
    ]
    const url = URL.createObjectURL(new Blob([copy.join('\r\n\r\n')], {type: 'text/plain;charset=utf-8'}))
    const link = document.createElement('a')
    link.href = url
    link.download = 'sample-measurements.txt'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 3000)
  }

  return (
    <section id="sample-verdict" aria-labelledby="measure-title" data-clarity-mask="true" className="mt-6 scroll-mt-28 rounded-2xl bg-neutral-950 p-4 text-white md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="measure-title" className="text-2xl font-black tracking-tight">Check your sample measurements</h3>
        <span className="text-sm font-bold text-poxiol-lime">{count} of {points.length} measured</span>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-200">
        Use one garment size at a time. Enter the chart target, agreed tolerance in either direction and actual measurement in cm. Leave unused rows blank. For unequal upper and lower limits, check the chart manually.
      </p>
      <noscript>Subtract the target from the actual measurement. Check the absolute difference against the agreed limit.</noscript>
      <div className="mt-4 divide-y divide-neutral-700 border-y border-neutral-700">
        {points.map((point, i) => (
          <fieldset key={point} className="min-w-0 py-4">
            <legend className="sr-only">{point} in cm</legend>
            <div className="grid items-center gap-3 lg:grid-cols-[1fr_2fr_1.25fr] lg:gap-8">
              <p aria-hidden="true" className="font-bold">{point}</p>
              <div className="grid min-w-0 grid-cols-3 gap-2">
                {fields.map((field, j) => (
                  <label key={field} className="min-w-0">
                    <span className="block text-xs font-semibold text-neutral-300">{field}</span>
                    <input type="text" inputMode="decimal" autoComplete="off" aria-label={point + ' ' + field + ' in cm'}
                      aria-describedby={'dimension-' + i} aria-invalid={checks[i].kind === 'invalid'}
                      value={rows[i][j]} onChange={e => {
                        const value = e.currentTarget.value.trim()
                        setRows(previous => previous.map((row, n) => n !== i ? row : row.map((old, k) => k === j ? value : old)))
                      }}
                      className="mt-1 min-h-11 w-full min-w-0 rounded-md border border-neutral-500 bg-neutral-900 px-2 text-base text-white tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-poxiol-lime" />
                  </label>
                ))}
              </div>
              <output id={'dimension-' + i} className={'text-sm font-bold ' + (checks[i].kind === 'inside' ? 'text-poxiol-lime' :
                checks[i].kind === 'outside' || checks[i].kind === 'invalid' ? 'text-amber-300' : 'text-neutral-300')}>
                {checks[i].text}
              </output>
            </div>
          </fieldset>
        ))}
      </div>
      <p className="mt-4 max-w-3xl text-sm leading-6 text-neutral-200" aria-live="polite">
        {outside > 0 ? 'Remeasure the flagged areas and request photos with the tape in place before sign-off.' :
          'Check the artwork and packing separately. Your measurements alone cannot confirm sample approval.'}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" disabled={waiting || !count} onClick={download}
          className="min-h-11 rounded-lg bg-poxiol-lime px-4 py-2 text-sm font-bold text-black disabled:cursor-not-allowed disabled:bg-neutral-300">
          Save measurements (.txt)
        </button>
        <button type="button" onClick={() => setRows(emptyRows())} className="min-h-11 rounded-lg border border-neutral-500 px-4 py-2 text-sm font-bold">
          Clear entries
        </button>
      </div>
      <p className="mt-3 text-xs leading-5 text-neutral-300">Entries stay on this page. Save a copy before leaving. This worksheet sends no approval or inquiry.</p>
    </section>
  )
}
