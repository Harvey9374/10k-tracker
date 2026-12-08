import { useState, useCallback, useMemo } from 'react'
import type { RehabState, CheckIn, TestAttempt, FlareLog, InjuryType } from '../types'
import { REHAB_PROTOCOLS, FLARE_RULES } from '../data/rehabProtocols'

const KEYS = {
  state:    'rehabState',
  checkins: 'rehabCheckins',
  tests:    'rehabTestAttempts',
  flares:   'rehabFlares',
} as const

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch { return fallback }
}

function save(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

const DEFAULT_STATE: RehabState = {
  version: 1,
  active: false,
  injuryType: null,
  startDate: '',
  currentStage: 1,
  stageEnteredAt: '',
}

export function useRehab() {
  const [state, setState] = useState<RehabState>(() => load(KEYS.state, DEFAULT_STATE))
  const [checkins, setCheckins] = useState<CheckIn[]>(() => load(KEYS.checkins, []))
  const [testAttempts, setTestAttempts] = useState<TestAttempt[]>(() => load(KEYS.tests, []))
  const [flares, setFlares] = useState<FlareLog[]>(() => load(KEYS.flares, []))

  const protocol = useMemo(() =>
    state.injuryType ? REHAB_PROTOCOLS[state.injuryType] : null,
    [state.injuryType]
  )

  const currentStageData = useMemo(() =>
    protocol?.stages.find(s => s.number === state.currentStage) ?? null,
    [protocol, state.currentStage]
  )

  const daysInRehab = useMemo(() => {
    if (!state.startDate) return 0
    const start = new Date(state.startDate)
    const now = new Date()
    return Math.floor((now.getTime() - start.getTime()) / 86400000)
  }, [state.startDate])

  const daysInStage = useMemo(() => {
    if (!state.stageEnteredAt) return 0
    const start = new Date(state.stageEnteredAt)
    const now = new Date()
    return Math.floor((now.getTime() - start.getTime()) / 86400000)
  }, [state.stageEnteredAt])

  const todayCheckin = useMemo(() =>
    checkins.find(c => c.date === todayStr()) ?? null,
    [checkins]
  )

  const recentCheckins = useMemo(() =>
    checkins.slice(-7),
    [checkins]
  )

  const detectFlare = useCallback((newCheckin: CheckIn): { isFlare: boolean; reason: string } => {
    const prev = checkins.filter(c => c.date < newCheckin.date).slice(-1)[0]
    const aboveThreshold = newCheckin.morningPain > FLARE_RULES.morningPainThreshold
    const bigRise = prev ? (newCheckin.morningPain - prev.morningPain) >= FLARE_RULES.riseThreshold : false
    if (aboveThreshold) return { isFlare: true, reason: `Morning pain ${newCheckin.morningPain}/10 is above the ${FLARE_RULES.morningPainThreshold}/10 threshold.` }
    if (bigRise) return { isFlare: true, reason: `Morning pain rose by ${newCheckin.morningPain - prev!.morningPain} points from yesterday.` }
    return { isFlare: false, reason: '' }
  }, [checkins])

  const recentFlareCount = useCallback((windowDays: number): number => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - windowDays)
    const cutoffStr = cutoff.toISOString().slice(0, 10)
    return flares.filter(f => f.date >= cutoffStr).length
  }, [flares])

  const startRehab = useCallback((injuryType: InjuryType) => {
    const today = todayStr()
    const next: RehabState = {
      version: 1,
      active: true,
      injuryType,
      startDate: today,
      currentStage: 1,
      stageEnteredAt: today,
    }
    setState(next)
    save(KEYS.state, next)
  }, [])

  const endRehab = useCallback(() => {
    const next: RehabState = { ...state, active: false, endedAt: todayStr() }
    setState(next)
    save(KEYS.state, next)
  }, [state])

  const advanceStage = useCallback(() => {
    if (!protocol || state.currentStage >= protocol.stages.length) return
    const today = todayStr()
    const next: RehabState = {
      ...state,
      currentStage: state.currentStage + 1,
      stageEnteredAt: today,
    }
    setState(next)
    save(KEYS.state, next)
  }, [state, protocol])

  const dropStage = useCallback(() => {
    if (state.currentStage <= 1) return
    const today = todayStr()
    const next: RehabState = {
      ...state,
      currentStage: state.currentStage - 1,
      stageEnteredAt: today,
    }
    setState(next)
    save(KEYS.state, next)
  }, [state])

  const submitCheckin = useCallback((checkin: CheckIn): { isFlare: boolean; reason: string; stageDrop: boolean } => {
    const updated = [...checkins.filter(c => c.date !== checkin.date), checkin]
      .sort((a, b) => a.date.localeCompare(b.date))
    setCheckins(updated)
    save(KEYS.checkins, updated)

    const flareResult = detectFlare(checkin)
    let stageDrop = false

    if (flareResult.isFlare) {
      const flareLog: FlareLog = {
        date: checkin.date,
        morningPain: checkin.morningPain,
        previousPain: checkins.filter(c => c.date < checkin.date).slice(-1)[0]?.morningPain ?? 0,
        action: 'volume_cut',
      }
      const prevFlareCount = recentFlareCount(FLARE_RULES.flareWindowDays)
      if (prevFlareCount >= FLARE_RULES.flaresBeforeStageDrop - 1) {
        flareLog.action = 'stage_drop'
        stageDrop = true
        dropStage()
      }
      const updatedFlares = [...flares, flareLog]
      setFlares(updatedFlares)
      save(KEYS.flares, updatedFlares)
    }

    return { ...flareResult, stageDrop }
  }, [checkins, flares, detectFlare, recentFlareCount, dropStage])

  const submitTestAttempt = useCallback((
    values: Record<string, number | boolean>
  ): { passed: boolean } => {
    if (!protocol || !currentStageData) return { passed: false }
    const test = currentStageData.progressionTest
    const passed = test.evaluate(values, recentCheckins)
    const attempt: TestAttempt = {
      id: `${state.injuryType}-${state.currentStage}-${Date.now()}`,
      date: todayStr(),
      fromStage: state.currentStage,
      toStage: state.currentStage + 1,
      passed,
      values,
    }
    const updated = [...testAttempts, attempt]
    setTestAttempts(updated)
    save(KEYS.tests, updated)
    if (passed) advanceStage()
    return { passed }
  }, [protocol, currentStageData, recentCheckins, state, testAttempts, advanceStage])

  const walkRunSession = useMemo(() => {
    if (!protocol) return null
    const wr = protocol.walkRunProtocol
    if (state.currentStage < wr.startStage) return null
    return {
      rounds: wr.rounds,
      runMins: wr.runMins,
      walkMins: wr.walkMins,
      totalMins: wr.rounds * (wr.runMins + wr.walkMins),
      progressionRule: wr.progressionRule,
    }
  }, [protocol, state.currentStage])

  return {
    state,
    protocol,
    currentStageData,
    daysInRehab,
    daysInStage,
    checkins,
    todayCheckin,
    recentCheckins,
    testAttempts,
    flares,
    walkRunSession,
    startRehab,
    endRehab,
    advanceStage,
    dropStage,
    submitCheckin,
    submitTestAttempt,
  }
}
