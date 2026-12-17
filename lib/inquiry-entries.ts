// Explicit public defaults shared by page links, the mobile bar and analytics.
// Never infer a product or destination market from search parameters.
export const wholesaleKitGuide = {
  source:'/resources/custom-soccer-kits-wholesale-guide/', product:'Soccer Uniforms', sport:'Soccer', intent:'quote',
} as const

export const sourcingEntries = [
  {source:'/oem-baseball-apparel-manufacturer/', product:'Baseball Uniforms', sport:'Baseball & Softball', intent:'quote'},
  {source:'/oem-volleyball-apparel-manufacturer/', product:'Volleyball Uniforms', sport:'Volleyball', intent:'quote'},
  {source:'/soccer-teamwear-supplier-usa/', product:'Soccer Uniforms', sport:'Soccer', intent:'quote'},
  {source:'/soccer-teamwear-supplier-uk/', product:'Soccer Uniforms', sport:'Soccer', intent:'quote'},
  {source:'/soccer-jersey-supplier-australia/', product:'Soccer Uniforms', sport:'Soccer', intent:'quote'},
  {source:'/projects/distributor-bulk-teamwear-program/', product:'Teamwear Package', sport:'', intent:'quote'},
  {source:'/customization/logo-name-number/', product:'Name and Number Printing', sport:'', intent:'contact'},
  {source:'/certificates-testing/', product:'Teamwear testing documents', sport:'', intent:'contact'},
  wholesaleKitGuide,
  {source:'/guides/custom-basketball-uniform-cost-factors/', product:'Basketball Uniforms', sport:'Basketball', intent:'quote'},
] as const

export function sourcingEntryFor(path: string) {
  return sourcingEntries.find(entry => entry.source === path)
}
