import { useState, useCallback } from 'react'
import type { WorkoutLog, TimeTrial, CalibratedZones } from '../types'

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function useWorkoutLogs() {
  const [logs, setLogs] = useState<WorkoutLog[]>(() => load('workoutLogs', []))

  const addLog = useCallback((log: Omit<WorkoutLog, 'id'>) => {
    setLogs(prev => {
      const next = [{ ...log, id: crypto.randomUUID() }, ...prev]
      save('workoutLogs', next)
      return next
    })
  }, [])

  const deleteLog = useCallback((id: string) => {
    setLogs(prev => {
      const next = prev.filter(l => l.id !== id)
      save('workoutLogs', next)
      return next
    })
  }, [])

  return { logs, addLog, deleteLog }
}

export function useTimeTrials() {
  const [trials, setTrials] = useState<TimeTrial[]>(() => load('timeTrials', []))

  const addTrial = useCallback((trial: Omit<TimeTrial, 'id'>) => {
    setTrials(prev => {
      const next = [{ ...trial, id: crypto.randomUUID() }, ...prev]
      save('timeTrials', next)
      return next
    })
  }, [])

  const deleteTrial = useCallback((id: string) => {
    setTrials(prev => {
      const next = prev.filter(t => t.id !== id)
      save('timeTrials', next)
      return next
    })
  }, [])

  return { trials, addTrial, deleteTrial }
}

export function useCalibratedZones() {
  const [zones, setZones] = useState<CalibratedZones | null>(() => load('calibratedZones', null))
  const saveZones = useCallback((z: CalibratedZones) => {
    setZones(z)
    save('calibratedZones', z)
  }, [])
  const clearZones = useCallback(() => {
    setZones(null)
    localStorage.removeItem('calibratedZones')
  }, [])
  return { zones, saveZones, clearZones }
}

export function useInjuryMode() {
  const [active, setActive] = useState<boolean>(() => {
    try { return localStorage.getItem('injuryMode') === 'true' } catch { return false }
  })
  const toggle = useCallback(() => {
    setActive(prev => {
      const next = !prev
      try { localStorage.setItem('injuryMode', next ? 'true' : 'false') } catch { /* */ }
      return next
    })
  }, [])
  return { injuryMode: active, toggleInjuryMode: toggle }
}

export function useSessionCompletions() {
  const [completions, setCompletions] = useState<string[]>(() => load('sessionCompletions', []))

  const toggleCompletion = useCallback((date: string) => {
    setCompletions(prev => {
      const next = prev.includes(date)
        ? prev.filter(d => d !== date)
        : [...prev, date]
      save('sessionCompletions', next)
      return next
    })
  }, [])

  return { completions, toggleCompletion }
}

export function useDayOverride() {
  const [overrides, setOverrides] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem('dayOverrides')
      if (!raw) return {}
      const data = JSON.parse(raw) as Record<string, string>
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - 7)
      const cutoffStr = cutoff.toISOString().slice(0, 10)
      return Object.fromEntries(Object.entries(data).filter(([d]) => d >= cutoffStr))
    } catch { return {} }
  })
  const setOverride = useCallback((dateStr: string, dayKey: string | null) => {
    setOverrides(prev => {
      const next = { ...prev }
      if (dayKey === null) { delete next[dateStr] } else { next[dateStr] = dayKey }
      try { localStorage.setItem('dayOverrides', JSON.stringify(next)) } catch {}
      return next
    })
  }, [])
  return { overrides, setOverride }
}

export function useReturnWeek() {
  const [returnStart, setReturnStart] = useState<string | null>(() => {
    try { return localStorage.getItem('returnWeekStart') || null } catch { return null }
  })

  const isReturnWeek = returnStart != null && (() => {
    const start = new Date(returnStart)
    const now = new Date()
    return (now.getTime() - start.getTime()) < 7 * 86400000
  })()

  const startReturnWeek = useCallback(() => {
    const d = new Date().toISOString().slice(0, 10)
    setReturnStart(d)
    try { localStorage.setItem('returnWeekStart', d) } catch {}
  }, [])

  const clearReturnWeek = useCallback(() => {
    setReturnStart(null)
    try { localStorage.removeItem('returnWeekStart') } catch {}
  }, [])

  const daysIntoReturn = returnStart
    ? Math.floor((new Date().getTime() - new Date(returnStart).getTime()) / 86400000)
    : 0

  return { isReturnWeek, returnStart, daysIntoReturn, startReturnWeek, clearReturnWeek }
}

export function usePlanControl() {
  const [weekOffset, setWeekOffset] = useState<number>(() => {
    try { return Number(localStorage.getItem('planWeekOffset') || '0') } catch { return 0 }
  })
  const [pausedAt, setPausedAt] = useState<string | null>(() => {
    try { return localStorage.getItem('planPausedAt') || null } catch { return null }
  })
  const pause = useCallback(() => {
    const d = new Date().toISOString()
    setPausedAt(d)
    try { localStorage.setItem('planPausedAt', d) } catch {}
  }, [])
  const resume = useCallback(() => {
    setPausedAt(null)
    try { localStorage.removeItem('planPausedAt') } catch {}
  }, [])
  const adjustWeeks = useCallback((delta: number) => {
    setWeekOffset(prev => {
      const next = Math.max(0, prev + delta)
      try { localStorage.setItem('planWeekOffset', String(next)) } catch {}
      return next
    })
  }, [])
  return { weekOffset, pausedAt, isPaused: pausedAt != null, pause, resume, adjustWeeks }
}
