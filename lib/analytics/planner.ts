'use client'

import {useEffect} from 'react'
import {tagPlannerBrief, trackPlanner} from './client'
import type {PlannerMode} from './core'

export function usePlannerMetrics(open: boolean, mode: PlannerMode, ready: boolean) {
  useEffect(() => {
    if (!open) return
    // Observe the current open view if consent arrives late. Never replay prior
    // downloads, changes or valid plans that predate consent.
    const view = () => trackPlanner('planner_open', mode)
    view()
    window.addEventListener('poxiol:analytics-ready', view)
    return () => window.removeEventListener('poxiol:analytics-ready', view)
  }, [open, mode])

  useEffect(() => {
    if (open && ready) trackPlanner('planner_ready', mode)
  }, [open, mode, ready])

  return {
    tag: <T extends object>(brief: T) => tagPlannerBrief(brief, mode),
    download: (item: 'brief'|'roster'|'sample'|'comparison') => trackPlanner('planner_download', mode, item),
    action: (item: 'teams'|'compare'|'sample'|'reorder') => trackPlanner('planner_action', mode, item),
  }
}
