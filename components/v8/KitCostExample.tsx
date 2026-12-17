// Link to the same editable example used by the wholesale guide.
export function KitCostExample() {
  return (
    <section id="kit-cost-example" aria-labelledby="kit-cost-title"
      className="mt-8 scroll-mt-28 border-y border-white/20 py-7 text-left sm:py-9">
      <p className="text-xs font-black uppercase tracking-[.16em] text-[#B6FF00]">Example · 12 outfield players</p>
      <h2 id="kit-cost-title" className="mt-3 text-balance text-2xl font-black tracking-tight sm:text-3xl">
        What does a home and away kit cost per player?
      </h2>
      <p className="mt-3 max-w-3xl leading-7 text-neutral-300">
        Ask each supplier to price the same list. Here, each player wears the same shorts with both jerseys. Goalkeeper kits are separate.
      </p>
      <dl className="my-6 grid grid-cols-3 gap-2 sm:gap-5">
        {[
          ['24', 'Jerseys', '12 home, 12 away'],
          ['12', 'Pairs of shorts', 'Shared across colors'],
          ['24', 'Pairs of socks', '12 in each color'],
        ].map(([count, label, detail]) => (
          <div key={label} className="flex flex-col border-l-2 border-[#B6FF00] pl-2 sm:pl-4">
            <dt className="mt-2 text-sm font-bold leading-5 sm:text-base">{label}</dt>
            <dd className="order-first text-3xl font-black tabular-nums sm:text-4xl">{count}</dd>
            <dd className="mt-1 text-sm leading-5 text-neutral-300">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="max-w-3xl leading-7 text-neutral-300">
        Add printing, setup and shipping only if the garment price excludes them. Divide the total by 12. Use one currency and flag missing charges before comparing offers.
      </p>
      <a href="/resources/custom-soccer-kits-wholesale-guide/#buyer-evidence"
        className="mt-3 inline-flex min-h-12 items-center gap-3 font-bold text-[#B6FF00] underline underline-offset-4">
        Review the 12-player example <span aria-hidden="true">→</span>
      </a>
    </section>
  )
}
