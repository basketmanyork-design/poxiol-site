// Only these public topic IDs can travel in a URL. All observations stay on the buyer's device.
export const reviews = {
  packing: {
    source:'/private-label-teamwear/', product:'Private Label Teamwear',
    title:'Do the labels match both samples?',
    answer:'Compare the sewn size, hangtag and bag on two different sizes against the same artwork revision. If one differs, identify the affected sizes and ask for a corrected pair before approving packing.',
    link:'/quality-control-process/', linkText:'Check sample measurements',
    topics:[
      ['labels','Size mismatch','Which label, hangtag or bag needs correction, and which sizes are affected?'],
      ['artwork','Artwork revision','Can you confirm the artwork revision and show both corrected sizes side by side?'],
      ['cartons','Packing by customer','Can you confirm the carton split and what must stay unchanged for a reorder?'],
    ],
  },
  measurement: {
    source:'/quality-control-process/', product:'Teamwear sample',
    title:'What if a measurement is outside tolerance?',
    answer:'Check the measurement points, unit and sample revision first. Compare the same size against an agreed tolerance. If no tolerance was agreed, request one before deciding whether to accept the sample.',
    link:'/certificates-testing/', linkText:'Check the scope of a report',
    topics:[
      ['method','Measurement method','Can you confirm the measurement points, units and size chart revision?'],
      ['limit','Tolerance by size','Which tolerance applies at each point, and which sizes should be measured again?'],
      ['repeat','Recheck evidence','Can you provide a dated remeasurement or revised sample for review before approval?'],
    ],
  },
  documents: {
    source:'/certificates-testing/', product:'Teamwear testing documents',
    title:'Does a test report cover my order?',
    answer:'Match the report’s sample description to the material, finish and colour you plan to order. Check the method, revision and required market with your buyer. If the scope differs, ask what would need a new test.',
    link:'/quality-control-process/', linkText:'Review the sample checks',
    topics:[
      ['scope','Product and market','Which documents, if any, cover my specific fabric, finish, colour and destination market?'],
      ['version','Report details','Can you confirm the laboratory, issue date, method version and tested sample reference?'],
      ['gaps','Missing evidence','What remains unverified, and would another sample or a new test be needed?'],
    ],
  },
} as const

export function factoryQuestions(source:string, selection:string) {
  if (source==='/sample-order/') return 'What information does my organization need for sample review, and how are international shipping charges confirmed?'
  const review=Object.values(reviews).find(item=>item.source===source)
  if (!review || !selection || selection.length>64) return ''
  const keys=selection.split(',')
  const chosen=review.topics.filter(topic=>keys.includes(topic[0]))
  return chosen.length===keys.length ? chosen.map(topic=>topic[2]).join('\n') : ''
}
