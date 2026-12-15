'use client'

import {useEffect, useRef, useState} from 'react'
import {usePlannerMetrics} from '@/lib/analytics/planner'
import {availableChecks, buildBrief, compareRows, sampleSheet, fabricNotes, garments, initialPlan, labels, modes, plannerMode, rosterCsv, type Mode, type Plan} from '@/lib/kit-planner'
import css from './KitPlanner.module.css'
import BuyerWorksheet from './BuyerWorksheet'
import {buyerChoices,entryMode,matchBreakdown,sampleOptions,sampleRequest,soccerUpgrade,teamsFor} from '@/lib/kit-planner'
import {contextFromPage} from '@/lib/inquiry-context'
import {openSampleReview} from '@/lib/sample-handoff'

function Select({title,value,items,change}:{title:string;value:string;items:string[];change:(v:string)=>void}){
  return <label>{title}<select value={value} onChange={e=>change(e.currentTarget.value)}>
    {items.map(v=><option key={v}>{v}</option>)}
  </select></label>
}
function Choices({title,items,active,change}:{title:string;items:string[];active:string[];change:(v:string[])=>void}){
  return <fieldset className={css.choices}><legend>{title}</legend>{items.map(v=>
    <button key={v} type="button" aria-pressed={active.includes(v)} onClick={()=>change(active.includes(v)?active.filter(i=>i!==v):[...active,v])}>
      {active.includes(v)?'✓ ':''}{v}
    </button>)}</fieldset>
}

// A diagram only. It does not represent a garment, customer or approved design.
function Jersey({basket,numbered}:{basket:boolean;numbered:boolean}){
  return <svg className={css.diagram} viewBox="0 0 176 160" aria-hidden="true">
    <defs><pattern id="kp-lines" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V7" stroke="#141711" strokeWidth="2" opacity=".12"/></pattern></defs>
    <g transform="translate(13 2) rotate(9 76 80)" fill="#383e33" stroke="#818875" strokeWidth="1.5">
      <path d="M31 22 60 10Q75 23 92 10L121 22 141 54 119 67 112 57 114 136Q76 141 37 136L40 57 32 67 10 54Z"/>
    </g>
    <g transform="rotate(-9 72 85)">
      <path id="kp-front" d={basket?'M38 14 59 10Q75 43 92 10L112 14Q110 42 118 51L117 138Q76 144 33 138L32 51Q40 42 38 14Z':'M29 24 59 10Q74 23 92 10L121 24 145 57 119 72 111 60 114 138Q76 144 36 138L39 60 31 72 5 57Z'} fill="#b6ff00" stroke="#10130e" strokeWidth="2"/>
      <use href="#kp-front" style={{fill:'url(#kp-lines)'}}/>
      <path d="M59 11Q74 35 92 11M37 133Q74 139 113 133" stroke="#131710" strokeWidth="3" fill="none"/>
      {basket?<path d="M44 15Q45 41 34 55M106 15Q104 42 116 55" stroke="#131710" strokeWidth="4" fill="none"/>:<path d="M9 53 33 67M118 67 141 53" stroke="#131710" strokeWidth="5"/>}
      {numbered&&<text x="75" y="99" fontSize="54" letterSpacing="-4" fontWeight="900" textAnchor="middle" fill="#131710">07</text>}
    </g>
  </svg>
}

export default function KitPlanner(){
  const [p,setPlan]=useState<Plan>(()=>initialPlan('soccer'))
  const [open,setOpen]=useState(false)
  const [notice,setNotice]=useState('')
  const [ready,setReady]=useState(false)
  const [expanded,setExpanded]=useState(false)
  const drafts=useRef<Partial<Record<Mode,Plan>>>({})
  const [soccerReference,setSoccerReference]=useState<string|null>(null)
  const editorTitle=useRef<HTMLHeadingElement>(null)
  const root=useRef<HTMLElement>(null)
  const focusNewTeam=useRef<number|null>(null)
  const number=useRef<HTMLInputElement>(null)
  const brief=buildBrief(p)
  const parts=matchBreakdown(p)
  const [sampling,setSampling]=useState(false)
  const [item,setItem]=useState('')
  const choices=sampleOptions(p)
  const selected=choices.includes(item)?item:choices[0]
  const stopHandoff=useRef<(()=>void)|undefined>(undefined)
  const routeLoaded=useRef(false)
  useEffect(()=>()=>stopHandoff.current?.(),[])
  const metrics=usePlannerMetrics(open,p.mode,Boolean(brief))
  const [snapshots,setSnapshots]=useState<Partial<Record<Mode,Plan>>>({})
  const saved=snapshots[p.mode]
  const changes=saved&&brief?compareRows(saved,p):[]
  const patch=(v:Partial<Plan>)=>{setPlan(old=>({...old,...v}));setNotice('')}
  const pick=(mode:Mode,homeAway=false)=>{
    if(mode===p.mode)return
    drafts.current[p.mode]=p
    if(mode==='soccer' && homeAway){
      const {plan,reference}=soccerUpgrade(p,drafts.current.soccer)
      setSoccerReference(reference)
      setPlan(plan)
      requestAnimationFrame(()=>{
        editorTitle.current?.focus({preventScroll:true})
        editorTitle.current?.scrollIntoView({block:'start',behavior:'instant'})
      })
    }else{
      setSoccerReference(null)
      setPlan(drafts.current[mode] ?? {...initialPlan(mode),buyer:p.buyer})
    }
    setSampling(false)
    setItem('')
    setNotice('')
  }
  useEffect(()=>{
    const start=()=>{
      const url=new URL(window.location.href)
      const requested=plannerMode(url.searchParams.get('planner'))
      const product=contextFromPage(url.pathname,url.search).product
      const mode=requested ? entryMode(requested,product) : product==='Warm-Up Wear' ? 'teamwear' : null
      // A direct warm-up quote can also open the collapsed planner later.
      const openPlanner=url.hash==='#kit-planner' || (!url.hash && Boolean(requested))
      if(!openPlanner && product!=='Warm-Up Wear')return
      // Back to the planner via a fragment must keep any unsaved edits in the active sport.
      if(!routeLoaded.current&&mode)setPlan(old=>old.mode===mode?old:drafts.current[mode]??initialPlan(mode,product))
      if(!routeLoaded.current && mode==='soccer' && url.searchParams.get('example')==='two-kits'){
        // Prefill only an empty plan on first entry.
        setPlan(old=>old.quantity||old.groups.length?old:{...old,quantity:'12',kit:'Home and away'})
        setNotice('Example for 12 outfield players. Adjust these numbers for your team.')
      }
      routeLoaded.current=true
      if(!openPlanner)return
      setOpen(true)
      if(url.hash==='#kit-planner')requestAnimationFrame(()=>root.current?.scrollIntoView({block:'start',behavior:'instant'}))
    }
    function available(){setReady(true)}
    start()
    if(document.documentElement.dataset.briefReady==='true')available()
    window.addEventListener('poxiol:brief-ready',available)
    window.addEventListener('hashchange',start)
    return ()=>{
      window.removeEventListener('poxiol:brief-ready',available)
      window.removeEventListener('hashchange',start)
    }
  },[])
  function useBrief(){
    if(!brief){setNotice('Check both quantities. Use whole numbers and enter at least one item.');number.current?.focus();return}
    const unhandled=window.dispatchEvent(new CustomEvent('poxiol:brief',{detail:metrics.tag(brief),cancelable:true}))
    setNotice(unhandled?'Use the summary below to fill the form manually.':'Review your project in the form. Nothing has been sent.')
  }
  function download(kind:'brief'|'roster'|'sample'|'comparison'){
    if(!brief)return
    const data=kind==='roster'?rosterCsv(p):kind==='sample'?sampleSheet(p):kind==='comparison'?
      (saved&&changes.length?'OPTION A (pinned)\r\n'+buildBrief(saved)!.summary+'\r\n\r\nOPTION B (current)\r\n'+brief.summary:''):brief.summary
    if(!data)return
    const url=URL.createObjectURL(new Blob([data],{type:kind==='roster'?'text/csv;charset=utf-8':'text/plain;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=url
    a.download=kind==='roster'?'poxiol-roster.csv':'poxiol-'+kind+'.txt'
    a.click()
    metrics.download(kind)
    window.setTimeout(()=>URL.revokeObjectURL(url),3000)
  }
  const inputCount=(value:string,title:string,key:'quantity'|'keepers')=>
    <label>{title}<input ref={key==='quantity'?number:undefined} value={value} inputMode="numeric" maxLength={7}
      placeholder={key==='quantity'?'Enter quantity':'0'} onChange={e=>patch({[key]:e.currentTarget.value})} /></label>
  const dropdown=(title:string,key:'kit'|'socks'|'sizes'|'jersey'|'shorts'|'mark'|'printing'|'buyer'|'product'|'training'|'repeat'|'reference'|'review',items:string[])=>
    <Select title={title} items={items} value={p[key]} change={v=>{patch({[key]:v});if(p.mode==='reorder'&&['repeat','reference','review'].includes(key))metrics.action('reorder')}}/>
  const soccer=p.mode==='soccer',basket=p.mode==='basketball'
  const multi=['teamwear','label','reorder'].includes(p.mode)
  return <section id="kit-planner" ref={root} aria-label="Teamwear kit planner" data-clarity-mask="true" className={css.planner}>
    <div className={css.shell}>
      <button className={css.open} type="button" aria-expanded={open} aria-controls="kit-planner-body" onClick={()=>setOpen(!open)}>
        <span><b>Build a teamwear brief</b><small>Split teams, compare kit options and prepare one quote request.</small></span>
        <span>{open?'Close':'Open'} <i aria-hidden="true">{open?'−':'+'}</i></span>
      </button>
      <noscript>List your garments, quantities, sizes and print requirements in the quote form below.</noscript>
      <div id="kit-planner-body" data-mobile-inquiry-hero hidden={!open}>
        <div className={css.nav} role="group" aria-label="Project type">
          {(Object.keys(modes) as Mode[]).map(m=><button key={m} type="button" aria-pressed={m===p.mode} onClick={()=>pick(m)}>{modes[m]}</button>)}
        </div>
        <div className={css.layout}>
          <div className={css.editor}>
            <h2 ref={editorTitle} tabIndex={-1}>{({soccer:'Plan your soccer kit',basketball:'Build a basketball set',label:'Specify your branding',training:'Plan your training kit',reorder:'Prepare a repeat order',teamwear:'Plan a teamwear order'})[p.mode]}</h2>
            <p>{({soccer:'Enter outfield and goalkeeper counts separately. For goalkeeper-only requests, use the quote form below.',basketball:'Choose each piece separately, including which sides need print.',training:'Choose a combination and review fit across the squad.',label:'Choose a garment, then select the labels and packaging to include in your quote.',reorder:'Keep the original design reference ready. Availability and timing need a fresh check.',teamwear:'Build one product line here. Add different sports or styles in the quote form.'})[p.mode]}</p>
            {soccer&&soccerReference!==null&&(soccerReference||p.kit!=='Home and away')&&<p className={css.reference}>
              {soccerReference&&<><strong>Teamwear draft: {soccerReference}.</strong> Confirm your player counts below. Return to Teamwear to review the original order. </>}
              {p.kit!=='Home and away'&&'Select Home and away under Kit per player for item totals.'}
            </p>}
            <div className={css.fields}>
              {multi&&dropdown('Product','product',garments)}
              {multi&&<Select title="Quote unit" value={p.unit} items={['sets','pieces']} change={v=>patch({unit:v as Plan['unit']})}/>}
              {p.mode==='teamwear'&&p.product==='Soccer Uniforms'&&<div className={css.upgrade}>
                <button type="button" onClick={()=>pick('soccer',true)}>Plan home &amp; away kits <span aria-hidden="true">→</span></button>
                <span>Count shirts, shorts and socks by player. Your Teamwear draft stays here while you plan.</span>
              </div>}
              {inputCount(p.quantity,soccer?'Outfield players':'Quantity','quantity')}
              {soccer&&inputCount(p.keepers,'Goalkeepers','keepers')}
              {soccer&&dropdown('Kit per player','kit',['Jersey only','Shirt and shorts','Shirt, shorts and socks','Home and away'])}
              {soccer&&p.kit==='Home and away'&&<>
                <Select title="Outfield shorts" items={['Shared','Separate']} value={p.shortStyle} change={shortStyle=>patch({shortStyle})}/>
                <Select title="Sock pairs per outfield player" items={['0','1','2']} value={p.sockPairs} change={sockPairs=>patch({sockPairs})}/>
                {teamsFor(p).some(t=>Number(t.keepers)>0)&&<Select title="Per goalkeeper" items={['One full kit','Two full kits','Shirt only']} value={p.keeperKit} change={keeperKit=>patch({keeperKit})}/>}
              </>}
              {soccer&&(p.kit.includes('socks')||Boolean(parts?.[2].total))&&dropdown('Socks','socks',['Club colours','Custom','Confirm later'])}
              {basket&&dropdown('Jersey','jersey',['Single layer','Reversible'])}
              {basket&&dropdown('Shorts','shorts',['Single layer','Reversible','No shorts'])}
              {p.mode==='training'&&dropdown('Training pieces','training',['Top and pants','Top and shorts','Top only'])}
              {p.mode==='reorder'&&dropdown('Changes','repeat',['Sizes and quantities only','New names or numbers','Artwork changes','Check a replacement fabric'])}
              {p.mode==='reorder'&&dropdown('Available reference','reference',['To be located','Previous sample','Approved artwork','Order reference','Garment photos'])}
              {p.mode==='reorder'&&dropdown('Review needed','review',['Confirm changes first','New print proof','Fabric comparison','Revised size check','Replacement sample'])}
              {dropdown('Personalisation','printing',[...(p.mode==='label'?['Confirm later']:[]),'Names and numbers','Numbers only','No roster print'])}
              {basket&&p.jersey==='Reversible'&&p.printing!=='No roster print'&&dropdown('Jersey print','mark',['One side','Both sides'])}
              {dropdown('Size range','sizes',['Confirm later','Youth','Adult','Mixed youth and adult'])}
              {dropdown('Buying for','buyer',buyerChoices)}
            </div>
            {parts&&<div id="piece-count" className={css.parts}>
              <h3>Home &amp; away breakdown</h3>
              <p>One set per player. Shared items count once. A full keeper kit includes a shirt, shorts and one pair of socks.</p>
              <table aria-label="Itemised quantities">
                <thead><tr><th scope="col">Item</th>{['Home','Away','Shared','GK','Total'].map(s=><th scope="col" key={s}>{s}</th>)}</tr></thead>
                <tbody>{parts.map(r=><tr key={r.name}><th scope="row">{r.name}</th>{[r.home,r.away,r.shared,r.gk,r.total].map((n,i)=><td key={i}>{n}</td>)}</tr>)}</tbody>
              </table>
              <p>GK = goalkeepers. Totals include all teams. Your brief keeps this breakdown with the player count.</p>
            </div>}
            {p.mode==='label'&&<Choices title="Itemise in the quote" items={labels} active={p.labels} change={v=>patch({labels:v})}/>}
            <div className={css.teams} id="team-split">
              <div className={css.bar}>
                <div><strong>Team split</strong><span>{p.groups.length ? (1+p.groups.length)+' teams · Shared kit options' : 'One kit specification, separate team totals'}</span></div>
                <button type="button" disabled={p.groups.length>=7} onClick={()=>{
                  focusNewTeam.current=p.groups.length
                  patch({groups:[...p.groups,{quantity:'',keepers:'0',sizes:p.sizes}]})
                  metrics.action('teams')
                }}>+ Add team</button>
              </div>
              {p.groups.length>0&&<p>Team 1 uses the counts and size range above. For different designs, add another product in the quote form.</p>}
              {p.groups.map((g,i)=>{
                const edit=(part:Partial<typeof g>)=>patch({groups:p.groups.map((t,j)=>j===i?{...t,...part}:t)})
                const name='Team '+(i+2)
                return <fieldset key={i} className={css.squad}>
                  <legend>{name}</legend>
                  <div className={css.fields}>
                    <label>{soccer?'Outfield players':'Quantity'}<input id={'group-count-'+i} ref={el=>{
                      if(el&&focusNewTeam.current===i){focusNewTeam.current=null;el.focus()}
                    }} aria-label={name+(soccer?' outfield players':' quantity')} inputMode="numeric" maxLength={7} value={g.quantity} onChange={e=>edit({quantity:e.currentTarget.value})} /></label>
                    {soccer&&<label>Goalkeepers<input aria-label={name+' goalkeepers'} inputMode="numeric" maxLength={7} value={g.keepers} onChange={e=>edit({keepers:e.currentTarget.value})} /></label>}
                    <Select title={name+' sizes'} value={g.sizes} items={['Confirm later','Youth','Adult','Mixed youth and adult']} change={sizes=>edit({sizes})}/>
                    <button type="button" className={css.remove} aria-label={'Remove '+name} onClick={()=>patch({groups:p.groups.filter((_,j)=>i!==j)})}>Remove team</button>
                  </div>
                </fieldset>
              })}
            </div>
            <div className={css.extra}>
              <button type="button" className={css.toggle} aria-expanded={expanded} aria-controls="sample-planning" onClick={()=>{setExpanded(!expanded);if(!expanded)metrics.action('sample')}}>
                <span aria-hidden="true">{expanded?'−':'+'}</span> Compare fabrics &amp; plan a sample
              </button>
              <div id="sample-planning" hidden={!expanded}>
              <div className={css.fabric}>
                {(Object.keys(fabricNotes) as (keyof typeof fabricNotes)[]).map(f=><button key={f} type="button" aria-pressed={p.fabric===f} onClick={()=>patch({fabric:f})}><strong>{f}</strong>{fabricNotes[f]}</button>)}
              </div>
              <Choices title="Sample approval checklist" items={availableChecks(p.printing)} active={p.checks} change={v=>patch({checks:v})}/>
              <p>Choose checks for a printable review sheet. Leave them all clear for the full list. Add a quantity first.</p>
              <button type="button" className={css.sheet} disabled={!brief} onClick={()=>download('sample')}>Save sample checklist (.txt)</button>
              <a href="/fabric-guide/" target="_blank" rel="noopener">Read the fabric guide ↗</a>
              </div>
            </div>
            <div className={css.options} id="compare-kits">
              <div className={css.bar}>
                <strong>Compare two options</strong>
                {!saved&&<button type="button" disabled={!brief} onClick={()=>{setSnapshots({...snapshots,[p.mode]:p});metrics.action('compare')}}>Pin option A</button>}
                {saved&&<button type="button" onClick={()=>setSnapshots({...snapshots,[p.mode]:undefined})}>Clear A</button>}
              </div>
              <p>{!saved?'Set a quantity, pin this version, then edit the kit to see what changes.':!brief?'Finish the current quantities to compare.':changes.length?'Only the current option goes into your quote. Swap to use the other one.':'Option A is saved. Change a selection above to see the differences.'} <small>Options stay here until you refresh or leave.</small></p>
              {saved&&brief&&changes.length>0&&<>
                <table className={css.diffs} aria-label="Differences between kit options">
                  <thead><tr><th scope="col">Change</th><th scope="col">A · Pinned</th><th scope="col">B · Current</th></tr></thead>
                  <tbody>{changes.map(([k,a,b])=><tr key={k}><th scope="row">{k}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
                </table>
                <div className={css.compareButtons}>
                <button type="button" onClick={()=>{setSnapshots({...snapshots,[p.mode]:p});setPlan(saved);setNotice('Options swapped. Review the current brief before applying it.')}}>Swap A and B</button>
                <button type="button" onClick={()=>download('comparison')}>Save comparison (.txt)</button>
                </div>
              </>}
            </div>
            <BuyerWorksheet plan={p} download={()=>download('roster')}/>
          </div>
          <aside className={css.preview} aria-label="Your brief">
            <div className={css.total}>
              <div><strong>YOUR BRIEF</strong><div aria-live="polite"><b>{brief?.quantity??'—'}</b> {brief?.quantity===1?brief.unit.slice(0,-1):brief?.unit??'items'}</div></div>
              <Jersey basket={basket} numbered={['Names and numbers','Numbers only'].includes(p.printing)}/>
            </div>
            <p className={css.brief}>{brief?.summary??'Enter a whole quantity to see your brief. Review each choice before adding it to your request.'}</p>
            {!brief && (p.quantity!==''||p.groups.length>0)&&<p role="alert" className={css.error}>Check {p.groups.length?'the counts for each team':soccer?'both counts':'the quantity'}. Enter {soccer?'at least one outfield player and zero or more goalkeepers':'a positive whole number'}. Limit of 1,000,000 items per line.</p>}
            <button type="button" className={css.apply} onClick={useBrief} disabled={!ready || !brief}>Use in quote form <span aria-hidden="true">↓</span></button>
            <p className={css.note}>Review before sending. Prices, quantities and timing are subject to project review.</p>
            <div className={css.handoff}>
              <button type="button" aria-expanded={sampling} aria-controls="sample-handoff" onClick={()=>setSampling(!sampling)}>Plan a sample from this brief <span aria-hidden="true">{sampling?'−':'+'}</span></button>
              <div hidden={!sampling} id="sample-handoff">
                <p>Choose one piece to request for review. Review the estimated bulk quantity separately on the sample form. Applications require approval.</p>
                <Select title="Sample piece" value={selected} items={choices} change={setItem}/>
                <button type="button" disabled={!brief} onClick={()=>{
                  stopHandoff.current?.()
                  stopHandoff.current=openSampleReview(sampleRequest(p,selected),setNotice)
                }}>Review sample in new tab ↗</button>
                <p>Check before adding it to the form. Nothing is submitted automatically.</p>
                {brief&&<details>
                  <summary>Copy sample notes manually</summary>
                  <p>Select {brief.product} and enter 1 piece in the blank form. Enter the estimated bulk quantity and unit separately if known. Copy these notes into Additional Details. If you change or clear the estimate, update the pasted quantities too. Copied notes do not sync automatically.</p>
                  <textarea id="manual-sample" aria-label="Sample notes to copy" readOnly rows={6} value={sampleRequest(p,selected)?.summary??''} onFocus={e=>e.currentTarget.select()}/>
                </details>}
                <a href="/sample-order/#sample-request-form" target="_blank" rel="noopener">Open blank sample form ↗</a>
              </div>
            </div>
            <div className={css.downloads}>
              <button type="button" disabled={!brief} onClick={()=>download('brief')}>Save brief (.txt)</button>
              <button type="button" disabled={!brief||brief.quantity>1000} onClick={()=>download('roster')}>Roster (.csv)</button>
            </div>
            <p className={css.note}>{brief&&brief.quantity>1000?'Roster downloads are limited to 1,000 rows.':'The blank roster stays on your device. Fill in player details offline.'}</p>
            <p role="status" className={css.feedback}>{notice}</p>
          </aside>
        </div>
      </div>
    </div>
  </section>
}
