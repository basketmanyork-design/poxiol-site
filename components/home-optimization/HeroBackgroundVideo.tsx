'use client'

import {useEffect,useRef,useState} from 'react'
import styles from './HomepageOptimization.module.css'

type ConnectionPreference = {saveData?:boolean;addEventListener?:(event:string,listener:()=>void)=>void;removeEventListener?:(event:string,listener:()=>void)=>void}

export function HeroBackgroundVideo() {
  const [mayPlay,setMayPlay]=useState(false)
  const [choice,setChoice]=useState<'play'|'pause'|null>(null)
  const [failed,setFailed]=useState(false)
  const video=useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktop=window.matchMedia('(min-width: 768px) and (pointer: fine)')
    const connection=(navigator as Navigator & {connection?:ConnectionPreference}).connection
    let idleHandle: number | undefined
    let timerHandle: number | undefined
    const cancelPending=()=>{
      if (idleHandle !== undefined) window.cancelIdleCallback(idleHandle)
      if (timerHandle !== undefined) window.clearTimeout(timerHandle)
      idleHandle=undefined
      timerHandle=undefined
    }
    const allowPlayback=()=>{
      if (desktop.matches && !motion.matches && !connection?.saveData) setMayPlay(true)
    }
    const startAfterLoad=()=>{
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle=window.requestIdleCallback(allowPlayback,{timeout:2000})
      } else {
        timerHandle=window.setTimeout(allowPlayback,0)
      }
    }
    const update=()=>{
      cancelPending()
      if (!desktop.matches || motion.matches || connection?.saveData) {
        setMayPlay(false)
      } else if (document.readyState === 'complete') {
        startAfterLoad()
      }
    }
    update()
    window.addEventListener('load',update)
    desktop.addEventListener('change',update)
    motion.addEventListener('change',update)
    connection?.addEventListener?.('change',update)
    return () => {
      cancelPending()
      window.removeEventListener('load',update)
      desktop.removeEventListener('change',update)
      motion.removeEventListener('change',update)
      connection?.removeEventListener?.('change',update)
    }
  },[])

  // Leave the media source detached on small screens until an explicit play.
  const playing = choice === 'play' || (choice === null && mayPlay)
  const attached = mayPlay || choice !== null
  useEffect(() => {
    const current = video.current
    if (!current || failed) return
    if (!playing) { current.pause(); return }
    let active = true
    current.play().catch(() => { if (active) setChoice('pause') })
    return () => { active = false; current.pause() }
  },[playing,failed,attached])

  if (failed) return null
  return <>
    <video key={attached?'motion':'poster'} ref={video} className={styles.heroVideo} autoPlay={playing} muted loop playsInline preload="none" poster="/images/poxiol-teamwear-range-banner-2x1.webp" aria-hidden="true" tabIndex={-1} onError={()=>setFailed(true)}>
      {attached ? <source src="/website-optimization/poxiol-hero-22s-720p.mp4" type="video/mp4" /> : null}
    </video>
    <button type="button" className={styles.videoButton} aria-label={playing ? 'Pause background video' : 'Play background video'} onClick={()=>setChoice(playing ? 'pause' : 'play')}>
      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 20 20" fill="currentColor">
        <path d={playing ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 2l13 8-13 8z'} />
      </svg>
    </button>
  </>
}
