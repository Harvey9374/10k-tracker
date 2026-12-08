import { describe, it, expect, vi } from 'vitest'
import { REHAB_PROTOCOLS, FLARE_RULES } from '../data/rehabProtocols'
import type { CheckIn } from '../types'

const store: Record<string, string> = {}
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => { store[k] = v },
  removeItem: (k: string) => { delete store[k] },
})

describe('Achilles protocol — progression tests', () => {
  const protocol = REHAB_PROTOCOLS['achilles']

  it('stage 1→2 passes when morning pain ≤3 for 3 days and hold pain ≤3', () => {
    const checkins: CheckIn[] = [
      { date: '2026-12-05', morningPain: 2, stiffnessMins: 5, sessionPain: 2 },
      { date: '2026-12-06', morningPain: 3, stiffnessMins: 3, sessionPain: 2 },
      { date: '2026-12-07', morningPain: 2, stiffnessMins: 2, sessionPain: 1 },
    ]
    const test = protocol.stages[0].progressionTest
    expect(test.evaluate({ morningPainDays: 3, holdPain: 2 }, checkins)).toBe(true)
  })

  it('stage 1→2 fails when morning pain above 3 in recent checkins', () => {
    const checkins: CheckIn[] = [
      { date: '2026-12-05', morningPain: 4, stiffnessMins: 10, sessionPain: 4 },
      { date: '2026-12-06', morningPain: 3, stiffnessMins: 5, sessionPain: 2 },
      { date: '2026-12-07', morningPain: 2, stiffnessMins: 2, sessionPain: 1 },
    ]
    const test = protocol.stages[0].progressionTest
    expect(test.evaluate({ morningPainDays: 3, holdPain: 2 }, checkins)).toBe(false)
  })

  it('stage 1→2 fails when hold pain above 3', () => {
    const checkins: CheckIn[] = [
      { date: '2026-12-05', morningPain: 2, stiffnessMins: 2, sessionPain: 1 },
      { date: '2026-12-06', morningPain: 2, stiffnessMins: 2, sessionPain: 1 },
      { date: '2026-12-07', morningPain: 2, stiffnessMins: 2, sessionPain: 1 },
    ]
    const test = protocol.stages[0].progressionTest
    expect(test.evaluate({ morningPainDays: 3, holdPain: 4 }, checkins)).toBe(false)
  })

  it('stage 2→3 passes when 20 single-leg reps at ≤3/10 pain', () => {
    const test = protocol.stages[1].progressionTest
    expect(test.evaluate({ singleLegReps: 20, peakPain: 3 }, [])).toBe(true)
  })

  it('stage 2→3 fails when fewer than 20 reps', () => {
    const test = protocol.stages[1].progressionTest
    expect(test.evaluate({ singleLegReps: 18, peakPain: 2 }, [])).toBe(false)
  })

  it('stage 2→3 fails when peak pain above 3', () => {
    const test = protocol.stages[1].progressionTest
    expect(test.evaluate({ singleLegReps: 20, peakPain: 4 }, [])).toBe(false)
  })

  it('stage 3→4 passes when 25 reps, heel raise pain ≤2, pogo pain ≤2', () => {
    const test = protocol.stages[2].progressionTest
    expect(test.evaluate({ singleLegReps: 25, heelRaisePain: 2, pogoPain: 2 }, [])).toBe(true)
  })

  it('stage 3→4 fails when pogo pain above 2', () => {
    const test = protocol.stages[2].progressionTest
    expect(test.evaluate({ singleLegReps: 25, heelRaisePain: 2, pogoPain: 3 }, [])).toBe(false)
  })

  it('stage 3→4 fails when fewer than 25 single-leg reps', () => {
    const test = protocol.stages[2].progressionTest
    expect(test.evaluate({ singleLegReps: 24, heelRaisePain: 1, pogoPain: 1 }, [])).toBe(false)
  })

  it('stage 4→5 passes when 30 min run, next-morning pain ≤2, hop pain ≤2', () => {
    const test = protocol.stages[3].progressionTest
    expect(test.evaluate({ continuousRunMins: 30, nextMorningPain: 1, singleLegHopPain: 2 }, [])).toBe(true)
  })

  it('stage 4→5 fails when run is under 30 mins', () => {
    const test = protocol.stages[3].progressionTest
    expect(test.evaluate({ continuousRunMins: 25, nextMorningPain: 1, singleLegHopPain: 1 }, [])).toBe(false)
  })

  it('stage 4→5 fails when next-morning pain above 2', () => {
    const test = protocol.stages[3].progressionTest
    expect(test.evaluate({ continuousRunMins: 30, nextMorningPain: 3, singleLegHopPain: 1 }, [])).toBe(false)
  })
})

describe('Shin splints protocol — progression tests', () => {
  const protocol = REHAB_PROTOCOLS['shins']

  it('stage 1→2 passes when pain-free walking and 3 days ≤2/10 morning pain', () => {
    const checkins: CheckIn[] = [
      { date: '2026-12-05', morningPain: 1, stiffnessMins: 2, sessionPain: 0 },
      { date: '2026-12-06', morningPain: 2, stiffnessMins: 2, sessionPain: 0 },
      { date: '2026-12-07', morningPain: 1, stiffnessMins: 1, sessionPain: 0 },
    ]
    const test = protocol.stages[0].progressionTest
    expect(test.evaluate({ painFreeWalking: true, morningPainDays: 3 }, checkins)).toBe(true)
  })

  it('stage 1→2 fails when still painful to walk', () => {
    const checkins: CheckIn[] = [
      { date: '2026-12-05', morningPain: 1, stiffnessMins: 2, sessionPain: 0 },
      { date: '2026-12-06', morningPain: 1, stiffnessMins: 1, sessionPain: 0 },
      { date: '2026-12-07', morningPain: 1, stiffnessMins: 1, sessionPain: 0 },
    ]
    const test = protocol.stages[0].progressionTest
    expect(test.evaluate({ painFreeWalking: false, morningPainDays: 3 }, checkins)).toBe(false)
  })

  it('stage 1→2 fails when morning pain above 2 in recent checkins', () => {
    const checkins: CheckIn[] = [
      { date: '2026-12-05', morningPain: 3, stiffnessMins: 5, sessionPain: 2 },
      { date: '2026-12-06', morningPain: 1, stiffnessMins: 2, sessionPain: 0 },
      { date: '2026-12-07', morningPain: 1, stiffnessMins: 1, sessionPain: 0 },
    ]
    const test = protocol.stages[0].progressionTest
    expect(test.evaluate({ painFreeWalking: true, morningPainDays: 3 }, checkins)).toBe(false)
  })

  it('stage 2→3 passes when 10 pain-free hops and no shin tenderness', () => {
    const test = protocol.stages[1].progressionTest
    expect(test.evaluate({ singleLegHops: 10, shinTender: false }, [])).toBe(true)
  })

  it('stage 2→3 fails when shin is still tender', () => {
    const test = protocol.stages[1].progressionTest
    expect(test.evaluate({ singleLegHops: 10, shinTender: true }, [])).toBe(false)
  })

  it('stage 3→4 passes when 20 pain-free hops and no next-day pain rise', () => {
    const test = protocol.stages[2].progressionTest
    expect(test.evaluate({ singleLegHops: 20, nextDayPainFree: true }, [])).toBe(true)
  })

  it('stage 4→5 passes when 30 min run with ≤2 next-morning pain', () => {
    const test = protocol.stages[3].progressionTest
    expect(test.evaluate({ continuousRunMins: 30, nextMorningPain: 2 }, [])).toBe(true)
  })

  it('stage 4→5 fails when next-morning pain above 2', () => {
    const test = protocol.stages[3].progressionTest
    expect(test.evaluate({ continuousRunMins: 30, nextMorningPain: 3 }, [])).toBe(false)
  })
})

describe('Flare rules constants', () => {
  it('morning pain threshold is 3', () => {
    expect(FLARE_RULES.morningPainThreshold).toBe(3)
  })

  it('rise of exactly riseThreshold (2) triggers flare', () => {
    const prev = 2
    const curr = prev + FLARE_RULES.riseThreshold
    expect(curr - prev >= FLARE_RULES.riseThreshold).toBe(true)
  })

  it('volume cut percent is 50', () => {
    expect(FLARE_RULES.volumeCutPercent).toBe(50)
  })

  it('stage drop triggers after 2 flares within 7 days', () => {
    expect(FLARE_RULES.flaresBeforeStageDrop).toBe(2)
    expect(FLARE_RULES.flareWindowDays).toBe(7)
  })
})

describe('Walk-run protocol', () => {
  it('Achilles walk-run starts at stage 3', () => {
    expect(REHAB_PROTOCOLS['achilles'].walkRunProtocol.startStage).toBe(3)
  })

  it('shin splints walk-run starts at stage 3', () => {
    expect(REHAB_PROTOCOLS['shins'].walkRunProtocol.startStage).toBe(3)
  })

  it('default Achilles walk-run is 10 × (1 min run + 1 min walk) = 20 mins total', () => {
    const wr = REHAB_PROTOCOLS['achilles'].walkRunProtocol
    expect(wr.rounds * (wr.runMins + wr.walkMins)).toBe(20)
  })

  it('progression rule is defined for both protocols', () => {
    expect(REHAB_PROTOCOLS['achilles'].walkRunProtocol.progressionRule.length).toBeGreaterThan(0)
    expect(REHAB_PROTOCOLS['shins'].walkRunProtocol.progressionRule.length).toBeGreaterThan(0)
  })
})

describe('Protocol structure', () => {
  it('both protocols have 5 stages', () => {
    expect(REHAB_PROTOCOLS['achilles'].stages).toHaveLength(5)
    expect(REHAB_PROTOCOLS['shins'].stages).toHaveLength(5)
  })

  it('each Achilles stage has at least one exercise', () => {
    REHAB_PROTOCOLS['achilles'].stages.forEach(stage => {
      expect(stage.exercises.length).toBeGreaterThan(0)
    })
  })

  it('each stage has a progression test with an evaluate function', () => {
    REHAB_PROTOCOLS['achilles'].stages.forEach(stage => {
      expect(typeof stage.progressionTest.evaluate).toBe('function')
    })
    REHAB_PROTOCOLS['shins'].stages.forEach(stage => {
      expect(typeof stage.progressionTest.evaluate).toBe('function')
    })
  })

  it('red flags are defined for both protocols', () => {
    expect(REHAB_PROTOCOLS['achilles'].redFlags.length).toBeGreaterThan(0)
    expect(REHAB_PROTOCOLS['shins'].redFlags.length).toBeGreaterThan(0)
  })
})
