/* eslint-disable @next/next/no-img-element -- Approved static assets retain their original bytes. */
import referenceManifest from '../../content/club-kit-reference/assets.json'

function KitRange() {
  return (
    <div className="mx-3 mb-5 grid overflow-hidden rounded-xl bg-[#101212] md:mx-6 md:mb-7 md:grid-cols-[2fr_3fr]">
      <figure className="relative flex items-center justify-center">
        <picture>
          <source media="(max-width: 640px)" srcSet="/website-optimization/soccer-480.webp" />
          <img src="/website-optimization/soccer-800.webp" width="800" height="999"
            alt="Navy POXIOL soccer jersey and shorts with a cream V-neck and cuffs"
            loading="lazy" decoding="async" className="block h-auto max-h-72 w-full object-contain md:max-h-[30rem]" />
        </picture>
        <figcaption className="absolute bottom-3 left-3 rounded bg-black/80 px-2 py-1 text-xs font-semibold text-white">Product illustration</figcaption>
      </figure>
      <div className="flex flex-col justify-center bg-[#F4F6EF] p-5 text-neutral-950 sm:p-8 lg:p-12">
        <h3 className="text-2xl font-black leading-tight tracking-tight lg:text-4xl">What goes in a match kit?</h3>
        <dl className="mt-5 divide-y divide-black/15 text-sm leading-6 md:text-base">
          <div className="pb-3">
            <dt className="font-extrabold">Jersey and shorts</dt>
            <dd>List both sizes for each player. Count home and away kits separately.</dd>
          </div>
          <div className="py-3">
            <dt className="font-extrabold">Goalkeeper kit</dt>
            <dd>Give the keeper quantity and colour separately so no player is counted twice.</dd>
          </div>
          <div className="pt-3">
            <dt className="font-extrabold">Socks and extras</dt>
            <dd>Specify socks in pairs. List training and travel items separately and check which pieces the quote covers.</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

function ArtworkGuide() {
  return (
    <div className="grid gap-4 px-3 pb-5 md:grid-cols-2 md:px-6 md:pb-7">
      {['Front artwork','Back artwork'].map((heading, i) => (
        <div key={heading} className="grid items-center gap-4 rounded-xl bg-[#F4F6EF] p-5 text-neutral-950 sm:grid-cols-[2fr_3fr] lg:p-8">
          <svg aria-hidden="true" viewBox="0 0 200 200" className="mx-auto w-36 max-w-full">
            <path fill="#152238" d="M67 12Q100 22 133 12L169 29 197 83 161 101 150 83V188Q100 195 50 188V83L39 101 3 83 31 29Z" />
            <path fill="#f3ebdf" d={i ? 'M67 12Q100 19 133 12Q100 38 67 12Z' : 'M67 12Q100 28 133 12L100 43Z'} />
            {i ? (
              <g fill="white" textAnchor="middle" fontWeight="bold">
                <text x="100" y="61" fontSize="14">PLAYER</text>
                <text x="100" y="132" fontSize="74">17</text>
              </g>
            ) : (
              <g fill="#b7ff00">
                <path d="M119 51H137V61Q137 69 128 73Q119 69 119 61Z" />
                <text x="100" y="109" textAnchor="middle" fontSize="15" fontWeight="bold" fill="white">SPONSOR</text>
              </g>
            )}
          </svg>
          <div>
            <h3 className="text-xl font-black">{heading}</h3>
            <p className="mt-2 text-sm leading-6 text-neutral-700">{i
              ? 'Match the spelling and number to the roster. Check contrast and number height on the smallest jersey.'
              : 'Mark the crest and sponsor positions. Supply artwork you have permission to use, with colours and print widths.'}</p>
          </div>
        </div>
      ))}
      <p className="text-sm leading-6 text-neutral-300 md:col-span-2">Illustrative placements only. Check the front and back of each colourway on the sample.</p>
    </div>
  )
}

function KitWorkflow() {
  const checks = [
    ['Define the kit', 'List garments, colours and sizes for each squad. Separate home, away and goalkeeper quantities.'],
    ['Check the artwork', 'Match the crest and sponsor files to each colourway. Proofread player names and numbers.'],
    ['Review a sample', 'Check fit, fabric, colours and decoration. Record any changes before approving bulk production.'],
    ['Check the packed set', 'Match each jersey to the shorts size and player number. Check labels and packing instructions against the roster.'],
  ]
  return (
    <ol className="grid gap-3 px-3 pb-5 sm:grid-cols-2 md:px-6 md:pb-7 xl:grid-cols-4">
      {checks.map(([title, body], index) => (
        <li key={title} className="rounded-xl border border-white/15 bg-neutral-900 p-5">
          <span className="text-sm font-black tracking-widest text-[#B7FF00]">STEP 0{index+1}</span>
          <h3 className="mb-2 mt-3 text-lg font-black">{title}</h3>
          <p className="text-sm leading-6 text-neutral-300">{body}</p>
        </li>
      ))}
    </ol>
  )
}

export function SoccerClubKitReferences() {
  return (
    <section className="bg-neutral-950 px-5 py-16 text-white md:px-10 md:py-24 xl:px-20" aria-labelledby="club-kit-reference-title">
      <div className="mx-auto max-w-7xl">
        <span id="specification" className="block scroll-mt-32" aria-hidden="true" />
        <p className="text-sm font-black uppercase tracking-[0.16em] text-[#B7FF00]">Club Kit Planning</p>
        <h2 id="club-kit-reference-title" className="mt-4 scroll-mt-32 text-3xl font-black uppercase tracking-tight md:text-5xl">Customisation Reference Library</h2>
        <p className="mt-5 max-w-3xl leading-8 text-neutral-300">Review kit components, construction, artwork and finishing options for your club. Use these references to prepare your brief, then confirm the details on a sample before bulk production.</p>
        <div className="mt-10 space-y-5">
          {referenceManifest.assets.map((asset, index) => (
            <details key={asset.id} open={index === 0} className="group overflow-hidden rounded-2xl border border-white/15 bg-white/[0.03]" data-club-kit-topic={asset.id}>
              <summary className="cursor-pointer px-5 py-5 text-lg font-black uppercase tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#B7FF00] md:px-7 md:text-xl">
                <span className="mr-3 text-[#B7FF00]">{asset.id}</span>{asset.title}
              </summary>
              {asset.id === '01' ? <KitRange /> : asset.id === '04' ? <ArtworkGuide /> : asset.id === '08' ? <KitWorkflow /> : (
                <div className="px-3 pb-5 md:px-6 md:pb-7">
                  <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#B7FF00]">{asset.kind === 'original-reference' ? 'Original reference' : 'Product illustration'}</p>
                  {asset.kind === 'original-reference' ? (
                    <ol className={`grid gap-3 ${asset.id === '02' || asset.id === '03' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5' : 'grid-cols-1 sm:grid-cols-3'}`} aria-label={asset.title}>
                      {asset.crops.map((crop) => (
                        <li key={crop.label} className="min-w-0 overflow-hidden rounded-xl bg-[#F5F6F4] text-neutral-950">
                          <figure>
                            <svg className="block h-auto w-full" viewBox={crop.rect.join(' ')} role="img" aria-label={`${asset.title}: ${crop.label}`} preserveAspectRatio="xMidYMid meet">
                              <title>{`${asset.title}: ${crop.label}`}</title>
                              <image href={asset.src} width={asset.width} height={asset.height} />
                            </svg>
                            <figcaption className="px-3 py-3 text-sm font-bold">{crop.label}</figcaption>
                          </figure>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <img src={asset.src} alt={asset.alt} width={asset.width} height={asset.height} loading="lazy" decoding="async" className="block h-auto w-full rounded-xl" />
                  )}
                  <p className="mt-4 max-w-4xl text-sm leading-7 text-neutral-300">{asset.caption}</p>
                </div>
              )}
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
