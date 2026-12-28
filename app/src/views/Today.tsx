import { useState, useRef } from 'react'
import { getWeekNumber, getPhase, getDaySession, PLAN_START, RACE_DATE, BENCHMARKS, PACE_GUIDE, formatPace, formatTime } from '../data/plan'
import { findExercise } from '../data/exercises'
import { getCircuitVariation, getSkipVariation, getProgressionAdvice, isStrengthLog, isSkipLog, exerciseToString, adjustedReps } from '../data/progression'
import { useSessionCompletions, useDayOverride, useReturnWeek } from '../hooks/useStore'
import { useWeather, calcHeatAdj } from '../hooks/useWeather'
import { useRehab } from '../hooks/useRehab'
import type { WorkoutLog, Phase, CalibratedZones } from '../types'

interface Props {
  logs: WorkoutLog[]
  onGoLog: () => void
  onGoRehab?: () => void
  calibratedZones?: CalibratedZones | null
  injuryMode: boolean
  onToggleInjuryMode: () => void
  weekOffset?: number
  pausedAt?: string | null
  isPaused?: boolean
  onPause?: () => void
  onResume?: () => void
  onAdjustWeeks?: (delta: number) => void
}

function fmtPaceRange(min: number, max: number): string {
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
  return `${fmt(min)}–${fmt(max)}/km`
}

function applyHeatToStr(paceStr: string, adjSecs: number): string {
  if (adjSecs <= 0 || paceStr === '—') return paceStr
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
  const rangeMatch = paceStr.match(/^(\d+):(\d{2})–(\d+):(\d{2})\/km$/)
  if (rangeMatch) {
    const min = parseInt(rangeMatch[1]) * 60 + parseInt(rangeMatch[2])
    const max = parseInt(rangeMatch[3]) * 60 + parseInt(rangeMatch[4])
    return `${fmt(min + adjSecs)}–${fmt(max + adjSecs)}/km`
  }
  const singleMatch = paceStr.match(/^(\d+):(\d{2})\/km$/)
  if (singleMatch) {
    const secs = parseInt(singleMatch[1]) * 60 + parseInt(singleMatch[2])
    return `${fmt(secs + adjSecs)}/km`
  }
  return paceStr
}

function substituteCalibrated(item: string, zones: CalibratedZones, heatAdj: number, phaseNumber?: number): string {
  const lower = item.toLowerCase()
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
  let zonePace: string | null = null

  // Phase 3+ uses aspirational sub-45 target paces for intervals and race pace — keep them hardcoded
  const useTargetPaces = (phaseNumber ?? 1) >= 3

  if (!useTargetPaces && /interval|800m|400m|1[,.]?000m|1km rep/.test(lower)) {
    zonePace = fmtPaceRange(zones.interval.min + heatAdj, zones.interval.max + heatAdj)
  } else if (!useTargetPaces && /tempo|threshold/.test(lower)) {
    zonePace = fmtPaceRange(zones.tempo.min + heatAdj, zones.tempo.max + heatAdj)
  } else if (!useTargetPaces && /race pace/.test(lower)) {
    zonePace = `${fmt(zones.racePace + heatAdj)}/km`
  } else if (/easy/.test(lower)) {
    zonePace = fmtPaceRange(zones.easy.min + heatAdj, zones.easy.max + heatAdj)
  }

  if (!zonePace) return item
  return item.replace(/\d+:\d{2}[–\-]\d+:\d{2}\/km|\d+:\d{2}\/km/, zonePace)
}

function isStrengthItem(item: string) { return /strength/i.test(item) }
function isMobilityItem(item: string) { return /^mobility/i.test(item.trim()) }
function isRecoveryItem(item: string) { return /^foam roll/i.test(item.trim()) }

function isSectionHeader(line: string) {
  if (line.startsWith('A.') || line.startsWith('B.') || line.startsWith('C.')) return true
  const part = line.split('(')[0].trim()
  return part.length >= 3 && part === part.toUpperCase() && /[A-Z]/.test(part)
}

function ExerciseCard({ line, accentColor }: { line: string; accentColor: string }) {
  const [open, setOpen] = useState(false)
  const [imgFailed, setImgFailed] = useState(false)
  const ex = findExercise(line)

  if (!ex) return (
    <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '2px 0' }}>{line}</div>
  )

  return (
    <div style={{ margin: '4px 0', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
      <div
        onClick={e => { e.stopPropagation(); setOpen(o => !o) }}
        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', cursor: 'pointer', background: open ? 'var(--surface)' : 'transparent' }}
      >
        <span style={{ flex: 1, fontSize: 13, color: 'var(--text)' }}>{line.trim()}</span>
        <span style={{ fontSize: 10, color: accentColor, fontWeight: 700 }}>{open ? '▲' : '▼ how'}</span>
      </div>
      {open && (
        <div style={{ padding: '10px 12px 12px', background: 'var(--surface)', borderTop: '1px solid var(--border)' }}>
          {ex.imageUrl && !imgFailed && (
            <img
              src={ex.imageUrl}
              alt={ex.name}
              onError={() => setImgFailed(true)}
              style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 6, marginBottom: 10, display: 'block' }}
            />
          )}
          {ex.svg && (!ex.imageUrl || imgFailed) && (
            <div style={{ marginBottom: 10, borderRadius: 6, overflow: 'hidden', background: 'var(--bg)', border: '1px solid var(--border)' }}
              dangerouslySetInnerHTML={{ __html: ex.svg }}
            />
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{ex.name}</span>
            <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 10, background: accentColor + '22', color: accentColor }}>{ex.position}</span>
          </div>
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>How to do it</div>
            {ex.steps.map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                <span style={{ flexShrink: 0, width: 18, height: 18, borderRadius: '50%', background: accentColor, color: '#fff', fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>{i + 1}</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, marginBottom: 6 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 5 }}>Key cues</div>
            {ex.cues.map((cue, i) => (
              <div key={i} style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 6, marginBottom: 4, lineHeight: 1.4 }}>
                <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>✓</span>
                <span>{cue}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 11, color: '#f97316', display: 'flex', gap: 6, paddingTop: 6, borderTop: '1px solid var(--border)', lineHeight: 1.4 }}>
            <span style={{ fontWeight: 800, flexShrink: 0 }}>⚠</span>
            <span><strong>Common mistake:</strong> {ex.mistake}</span>
          </div>
        </div>
      )}
    </div>
  )
}

function CircuitDetail({ circuit, accentColor }: { circuit: string[]; accentColor: string }) {
  return (
    <div style={{ marginTop: 8 }}>
      {circuit.map((line, i) => {
        const isHeader = isSectionHeader(line)
        const isExercise = line.startsWith('  ') && !isHeader && line.trim().length > 0
        if (isHeader) return (
          <div key={i} style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: accentColor, marginTop: 10, marginBottom: 4 }}>{line.trim()}</div>
        )
        if (isExercise) return <ExerciseCard key={i} line={line} accentColor={accentColor} />
        if (line === '') return <div key={i} style={{ height: 4 }} />
        return <div key={i} style={{ fontSize: 12, color: 'var(--text-muted)', padding: '2px 0' }}>{line}</div>
      })}
    </div>
  )
}

function isSkipItem(item: string) { return /^skip intervals?/i.test(item.trim()) }

function SessionItem({ item, phase, logs, calibratedZones, heatAdjSecs }: { item: string; phase: Phase | null; logs: WorkoutLog[]; calibratedZones?: CalibratedZones | null; heatAdjSecs?: number }) {
  const displayItem = calibratedZones ? substituteCalibrated(item, calibratedZones, heatAdjSecs ?? 0, phase?.number) : item
  const [open, setOpen] = useState(false)
  const hasStrength = isStrengthItem(item) && !!phase?.strengthCircuit?.length
  const hasSkip = isSkipItem(item)
  const hasMobility = isMobilityItem(item) && !!phase?.mobilityCircuit?.length
  const hasRecovery = isRecoveryItem(item) && !!phase?.recoveryCircuit?.length
  const isExpandable = hasStrength || hasSkip || hasMobility || hasRecovery

  if (!isExpandable) return <li>{displayItem}</li>

  const phaseNum = phase?.number ?? 1
  const accentColor = (hasStrength || hasSkip) ? 'var(--accent-2)' : 'var(--accent)'
  const expandLabel = hasStrength ? 'show exercises' : hasSkip ? 'show session' : 'show routine'

  // Compute varied content and progression advice
  const strengthCount = logs.filter(l => isStrengthLog(l.sessionType)).length
  const skipCount = logs.filter(l => isSkipLog(l.sessionType)).length

  const circuitVariation = hasStrength ? getCircuitVariation(strengthCount, phaseNum) : null
  const skipVariation = hasSkip && !hasStrength ? getSkipVariation(skipCount, phaseNum) : null

  const adviceType = hasStrength ? 'Strength + Conditioning' : hasSkip ? 'Skip + Mobility' : ''
  const advice = (hasStrength || hasSkip) ? getProgressionAdvice(logs, adviceType) : null

  // Build circuit lines for strength variation — use adjusted reps from progression
  const variedCircuit: string[] = circuitVariation ? [
    'LOWER BODY',
    ...circuitVariation.lower.map(e => `  ${exerciseToString({ ...e, reps: adjustedReps(e) })}`),
    '',
    'UPPER BODY + CORE',
    ...circuitVariation.upper.map(e => `  ${exerciseToString({ ...e, reps: adjustedReps(e) })}`),
    '',
    circuitVariation.rounds,
  ] : []

  const staticCircuit = !hasStrength && !hasSkip
    ? (hasMobility ? phase!.mobilityCircuit! : phase!.recoveryCircuit!)
    : null

  return (
    <li style={{ flexDirection: 'column', alignItems: 'flex-start', cursor: 'pointer' }} onClick={() => setOpen(o => !o)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, width: '100%' }}>
        <span style={{ flex: 1 }}>{displayItem}</span>
        <span style={{ fontSize: 11, color: accentColor, fontWeight: 700, flexShrink: 0 }}>
          {open ? '▲ hide' : `▼ ${expandLabel}`}
        </span>
      </div>
      {open && (
        <div style={{ marginTop: 8, width: '100%' }}>
          {/* Progression advice banner */}
          {advice && (
            <div style={{
              background: `${advice.color}18`,
              border: `1px solid ${advice.color}50`,
              borderRadius: 6,
              padding: '8px 10px',
              marginBottom: 10,
            }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: advice.color }}>
                {advice.icon} {advice.message}
              </div>
              {advice.specifics.map((s, i) => (
                <div key={i} style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>• {s}</div>
              ))}
            </div>
          )}

          {/* Strength: varied circuit */}
          {circuitVariation && (
            <>
              <div style={{ fontSize: 11, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
                Variation {circuitVariation.label} — {circuitVariation.focus}
              </div>
              <CircuitDetail circuit={variedCircuit} accentColor={accentColor} />
            </>
          )}

          {/* Skip: varied session structure */}
          {skipVariation && (
            <>
              <div style={{ fontSize: 11, fontWeight: 700, color: accentColor, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>
                {skipVariation.label}
              </div>
              <div style={{ paddingLeft: 12, borderLeft: `2px solid ${accentColor}` }}>
                {skipVariation.structure.map((line, i) => (
                  <div key={i} style={{ fontSize: 13, color: 'var(--text-muted)', padding: '2px 0' }}>{line}</div>
                ))}
              </div>
            </>
          )}

          {/* Mobility / recovery: static content */}
          {staticCircuit && <CircuitDetail circuit={staticCircuit} accentColor={accentColor} />}
        </div>
      )}
    </li>
  )
}

const INJURY_SESSIONS: Record<string, { title: string; items: string[] }> = {
  monday:    { title: 'Gentle Recovery — Injury Mode', items: ['Easy walk or stationary bike: 20–30 mins (no impact)', 'Seated calf raises: 3 × 20 each leg', 'Hip flexor & hamstring stretches: 10 mins', 'Ice any sore area: 10–15 mins', 'No running or high-impact activity'] },
  tuesday:   { title: 'Upper Body Only — Injury Mode', items: ['Upper body strength session: 40 mins', 'No lower-body loading exercises', 'Gentle core work (dead bug, plank): 10 mins', 'Foam roll calves and shins: 10 mins'] },
  wednesday: { title: 'Light Conditioning — Injury Mode', items: ['Gentle flat walk: 20–30 mins', 'Resistance band glute work: 15 mins', 'Seated calf raises: 3 × 20 each leg', 'Hip mobility circuit: 10 mins'] },
  thursday:  { title: 'Rest & Assess — Injury Mode', items: ['Full rest or gentle yoga/stretching: 20 mins', 'Foam roll full lower body: 10 mins', 'Rate pain level 1–10. Improving? Plan gradual return.', 'If pain above 3/10 consult a physio'] },
  friday:    { title: 'Test Run — Injury Mode', items: ['5-min walk warm-up', 'Attempt 5-min easy jog — stop immediately at any pain', 'If pain-free: continue 10–15 mins at very easy pace', 'If any pain: rest and book physio'] },
  weekend:   { title: 'Active Recovery — Injury Mode', items: ['Swimming or cycling (low impact): 30–40 mins if available', 'No running until pain-free for 48 hrs', 'Gentle walk alternative: 30 mins flat', 'Reassess Monday — plan return-to-run if improving'] },
}

const DAY_TO_SESSION_KEY = ['weekend', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'weekend']

const ALL_PLAN_DAYS = [
  { key: 'monday',    label: 'Monday',    type: 'run' },
  { key: 'tuesday',   label: 'Tuesday',   type: 'strength' },
  { key: 'wednesday', label: 'Wednesday', type: 'conditioning' },
  { key: 'thursday',  label: 'Thursday',  type: 'recovery' },
  { key: 'friday',    label: 'Friday',    type: 'run' },
  { key: 'weekend',   label: 'Weekend',   type: 'run' },
]

const DAY_KEY_EMOJI: Record<string, string> = {
  monday: '🏃', tuesday: '💪', wednesday: '⚡', thursday: '🧘', friday: '🏃', weekend: '🏃',
}

function getLightSession(dayKey: string, phaseType?: string): { title: string; items: string[] } {
  const isRun = dayKey === 'monday' || dayKey === 'friday' || dayKey === 'weekend'
  const isStrength = dayKey === 'tuesday'
  const isConditioning = dayKey === 'wednesday'

  if (isRun) return {
    title: 'Easy Movement — Light Day',
    items: [
      'Warm-up: 5 min slow walk',
      '20–25 min very easy jog or walk-jog — RPE 3/10 only, fully conversational',
      'No structured work, no intervals, no pace targets today',
      'Stop early if needed — listening to your body IS the session',
      'Cool-down: 5 min walk + gentle calf and hip stretch',
    ],
  }
  if (isStrength) return {
    title: 'Light Strength — 1 Round Only',
    items: [
      '1 round of the strength circuit only (drop to bodyweight if needed)',
      'Skip the skip finisher today',
      'No heavy loading — technique focus only',
      'Finish with 10 min gentle stretching',
    ],
  }
  if (isConditioning) return {
    title: 'Gentle Conditioning — Light Day',
    items: [
      '10 min easy ropeless skip — steady, no fast efforts',
      'Seated calf raises: 2 × 15 each leg (bodyweight only)',
      'Hip mobility circuit: 10 mins',
      'Skip any hard intervals today',
    ],
  }
  void phaseType
  return {
    title: 'Rest & Recovery — Full Rest Day',
    items: [
      'Full rest today — no exercise',
      'Hydrate well and prioritise sleep tonight',
      'Gentle walk if you feel up to it: 15–20 mins flat only',
      '5 min foam roll if any soreness',
    ],
  }
}

function loadStravaWeekKm(weekStartStr: string, weekEndStr: string): number {
  try {
    const raw = localStorage.getItem('stravaActivities')
    if (!raw) return 0
    const acts: Array<{ start_date_local: string; distance: number }> = JSON.parse(raw)
    return acts
      .filter(a => {
        const d = a.start_date_local.slice(0, 10)
        return d >= weekStartStr && d <= weekEndStr
      })
      .reduce((sum, a) => sum + a.distance / 1000, 0)
  } catch { return 0 }
}

function toLocalDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function getWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1))
  d.setHours(0, 0, 0, 0)
  return d
}

function parseWeeklyKmTarget(target: string): { min: number; max: number } | null {
  const m = target.match(/(\d+)[–\-](\d+)/)
  if (m) return { min: parseInt(m[1]), max: parseInt(m[2]) }
  return null
}

const RETURN_WEEK_SESSIONS: Record<number, { title: string; items: string[] }> = {
  0: { // Sunday
    title: 'Rest Day',
    items: [
      'Full rest — no running. Legs are adapting to impact load again.',
      'Gentle mobility: 10 min calf + hamstring stretch',
      'Slow heel raises: 2 × 15 each leg — keep the tendon ticking over',
    ],
  },
  1: { // Monday
    title: 'Return Run 1 — Easy 20–25 min',
    items: [
      '⚠ This is your Achilles check-in run. No intervals, no effort.',
      'Walk 5 min to warm up — do not skip this',
      'Easy jog: 20–25 mins at conversational pace (6:00–6:30/km)',
      '  If the ankle talks at any point, walk it home — that is a win, not a failure',
      'Walk 5 min cool-down',
      'Evening: note your Achilles stiffness level (0–10) — check again tomorrow morning',
      'If morning stiffness is under 10 mins and ≤2/10 pain: Wednesday run is on',
    ],
  },
  2: { // Tuesday
    title: 'Strength + Light Run',
    items: [
      'Strength circuit — 3 rounds at normal load (maintain, do not push)',
      '  Avoid Bulgarian split squats if Achilles is tender — sub goblet squats instead',
      'Easy jog: 15–20 mins at easy zone (6:00–6:30/km) after circuits',
      '  On tired legs intentionally — this is fine, keep the pace genuinely easy',
      'Skip intervals replaced with slow heel raises: 3 × 15 each leg',
    ],
  },
  3: { // Wednesday
    title: 'Stability Circuit + Optional Short Run',
    items: [
      'Stability circuit — 3 rounds as normal',
      'Optional run (do this only if Monday morning stiffness was ≤2/10):',
      '  Easy jog: 20 mins at 6:00–6:30/km — no fartlek yet',
      'If any Achilles discomfort from Monday: skip the run, do 20 mins mobility instead',
      'Eccentric heel raises after session: 3 × 15 slow each leg — these protect the tendon',
    ],
  },
  4: { // Thursday
    title: 'Mobility (Full Session)',
    items: [
      'Foam roll calves and shins: 60–90 sec each',
      'Lacrosse ball or roller on glutes: 2 mins each side',
      'Deep pigeon pose: 90 sec each side',
      'Hip flexor lunge with rotation: 60 sec each side',
      'Calf stretch — straight leg + bent knee: 60 sec each leg each',
      'Child\'s pose with side reach: 45 sec each side',
    ],
  },
  5: { // Friday
    title: 'Return Run 2 — 25–30 min Easy',
    items: [
      'If Monday and Wednesday were pain-free: this is your longest run this week',
      'Walk 5 min warm-up',
      'Easy jog: 25–30 mins at 6:00–6:30/km',
      'Optional (only if feeling strong and Achilles silent): 3 × 2 min at 5:30/km with 2 min easy between — just a touch of pace, not tempo',
      'Walk 5 min cool-down',
      'Eccentric heel raises after: 3 × 15 slow each leg',
      'Evening: assess the week — if two runs were clean, you are ready for plan Week 1 next week',
    ],
  },
  6: { // Saturday
    title: 'Easy Walk or Rest',
    items: [
      'No long run this week — tendons need recovery time between first runs back',
      'Option A: 30–40 min easy walk at comfortable pace',
      'Option B: Rest — especially if you feel any Achilles tightness',
      'Heel raises: 2 × 15 each leg if doing option B',
    ],
  },
}

export default function Today({ logs, onGoLog, onGoRehab, calibratedZones, injuryMode, onToggleInjuryMode, weekOffset, pausedAt, isPaused, onPause, onResume, onAdjustWeeks }: Props) {
  const today = new Date()
  const week = getWeekNumber(today, weekOffset ?? 0, pausedAt)
  const [lightMode, setLightMode] = useState(false)
  const phase = getPhase(week)
  const [expandedSession, setExpandedSession] = useState(true)
  const { completions, toggleCompletion } = useSessionCompletions()
  const { state: rehabState, currentStageData } = useRehab()
  const { isReturnWeek, clearReturnWeek } = useReturnWeek()
  const returnDaySession = RETURN_WEEK_SESSIONS[today.getDay()]

  const daysToRace = Math.ceil((RACE_DATE.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  const planStarted = today >= PLAN_START
  const daysUntilStart = Math.ceil((PLAN_START.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  const todayStr = toLocalDateStr(today)
  const loggedToday = logs.filter(l => l.date === todayStr)
  const todayMarkedComplete = completions.includes(todayStr)

  const { overrides, setOverride } = useDayOverride()
  const naturalDayKey = DAY_TO_SESSION_KEY[today.getDay()]
  const dayOverride = overrides[todayStr] ?? null
  const [showSwapPicker, setShowSwapPicker] = useState(false)

  const daySession = phase ? getDaySession(phase, week, today, dayOverride ?? undefined) : null
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const todayName = dayNames[today.getDay()]

  const planProgress = Math.min(Math.round((week / 52) * 100), 100)
  const nextBenchmark = BENCHMARKS.find(b => b.week >= week)
  const paceInfo = phase ? PACE_GUIDE.find(p => p.phase === phase.number) : null

  // Weekly km + adherence
  const weekStart = getWeekStart(today)
  const weekStartStr = toLocalDateStr(weekStart)
  const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 6)
  const weekEndStr = toLocalDateStr(weekEnd)
  const weekLogs = logs.filter(l => l.date >= weekStartStr && l.date <= weekEndStr)
  const weekManualKm = weekLogs.reduce((acc, l) => acc + (l.distanceKm ?? 0), 0)
  const weekStravaKm = loadStravaWeekKm(weekStartStr, weekEndStr)
  const weekKm = weekManualKm + weekStravaKm
  const weekTarget = phase ? parseWeeklyKmTarget(phase.weeklyTarget) : null

  const injurySessionKey = DAY_TO_SESSION_KEY[today.getDay()]
  const injuryDaySession = INJURY_SESSIONS[injurySessionKey]

  const { weather, loading: weatherLoading, permissionDenied, cityError, savedCity, fetchByCity } = useWeather()
  const heatAdj = weather ? calcHeatAdj(weather.feelsLikeC, weather.humidity) : null
  const heatAdjSecs = heatAdj?.adjSecs ?? 0
  const cityInputRef = useRef<HTMLInputElement>(null)
  const [editingCity, setEditingCity] = useState(false)

  // RPE-based time trial prompt
  const last3EasyRuns = logs
    .filter(l => l.sessionType === 'Easy Run' && typeof l.perceivedEffort === 'number')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
  const recentlyCalibrated = calibratedZones &&
    (Date.now() - new Date(calibratedZones.calibratedAt).getTime()) < 28 * 24 * 60 * 60 * 1000
  const showTimeTrialPrompt =
    !recentlyCalibrated &&
    last3EasyRuns.length >= 3 &&
    last3EasyRuns.every(l => (l.perceivedEffort ?? 10) <= 3)
  const avgEasyRPE = last3EasyRuns.length === 3
    ? Math.round(last3EasyRuns.reduce((s, l) => s + (l.perceivedEffort ?? 0), 0) / 3 * 10) / 10
    : null

  // Day dots for the week (Mon–Sun)
  const weekDots = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + i)
    const dateStr = toLocalDateStr(d)
    return {
      dateStr,
      label: ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i],
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
      isDone: completions.includes(dateStr),
    }
  })

  return (
    <div className="view">
      <div className="race-hero">
        <div className="rh-label">Race Day Countdown</div>
        <div className="rh-days">{daysToRace}</div>
        <div className="rh-unit">days to go</div>
        <div className="rh-date">Target: Sub-45:00 · 15 May 2027</div>
      </div>

      {!planStarted ? (
        <div className="card">
          <div className="card-title">Plan Status</div>
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--warn)' }}>{daysUntilStart}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>days until plan starts (25 May 2026)</div>
          </div>
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-box">
              <div className="stat-value green">{week}</div>
              <div className="stat-label">of 52 Weeks</div>
            </div>
            <div className="stat-box">
              <div className="stat-value blue">{phase?.number ?? '—'}</div>
              <div className="stat-label">{phase?.name.split(' ')[0] ?? 'Phase'}</div>
            </div>
            <div className="stat-box">
              <div className="stat-value warn">{planProgress}%</div>
              <div className="stat-label">Complete</div>
            </div>
          </div>

          {/* Plan Controls */}
          <div className="card" style={{ padding: '10px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {isPaused ? (
                <>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 12, padding: '3px 10px' }}>⏸ Plan Paused</span>
                  <button
                    onClick={onResume}
                    style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', background: 'var(--accent-dim)', border: '1.5px solid var(--accent)', borderRadius: 8, padding: '4px 12px', cursor: 'pointer' }}
                  >Resume</button>
                </>
              ) : (
                <button
                  onClick={onPause}
                  style={{ fontSize: 12, color: 'var(--text-muted)', background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 12px', cursor: 'pointer' }}
                >⏸ Pause Plan</button>
              )}
              <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
                <button
                  onClick={() => onAdjustWeeks?.(1)}
                  style={{ fontSize: 12, color: 'var(--text-muted)', background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 10px', cursor: 'pointer' }}
                >← Back 1 week</button>
                <button
                  onClick={() => onAdjustWeeks?.(-1)}
                  disabled={(weekOffset ?? 0) === 0}
                  style={{ fontSize: 12, color: (weekOffset ?? 0) === 0 ? 'var(--text-dim)' : 'var(--text-muted)', background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '4px 10px', cursor: (weekOffset ?? 0) === 0 ? 'default' : 'pointer', opacity: (weekOffset ?? 0) === 0 ? 0.4 : 1 }}
                >→ Forward 1 week</button>
              </div>
            </div>
            {(weekOffset ?? 0) > 0 && (
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>
                Week adjusted −{weekOffset} <button onClick={() => onAdjustWeeks?.(-(weekOffset ?? 0))} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: 11, cursor: 'pointer', padding: 0 }}>Reset</button>
              </div>
            )}
          </div>

          <div className="card" style={{ paddingBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <span>Plan progress</span>
              <span>Week {week} / 52</span>
            </div>
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width: `${planProgress}%` }} />
            </div>
            {phase && (
              <div style={{ marginTop: 10, fontSize: 13, color: 'var(--text-muted)' }}>
                <span className="badge badge-green" style={{ marginRight: 6 }}>{phase.name}</span>
                {phase.dateRange}
              </div>
            )}
          </div>

          {/* Weekly summary card */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div className="card-title" style={{ marginBottom: 0 }}>This Week</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {weekDots.filter(d => d.isDone).length}/{weekDots.filter(d => !d.isFuture).length} sessions
              </div>
            </div>

            {/* Day dots */}
            <div style={{ display: 'flex', gap: 6, justifyContent: 'space-between', marginBottom: 14 }}>
              {weekDots.map((dot, i) => (
                <button
                  key={i}
                  onClick={() => !dot.isFuture && toggleCompletion(dot.dateStr)}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    background: 'none',
                    border: 'none',
                    cursor: dot.isFuture ? 'default' : 'pointer',
                    padding: 0,
                  }}
                >
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: dot.isDone ? 'var(--accent)' : dot.isToday ? 'var(--accent-dim)' : 'transparent',
                    border: `2px solid ${dot.isDone ? 'var(--accent)' : dot.isToday ? 'var(--accent)' : 'var(--border)'}`,
                    fontSize: 13,
                    fontWeight: 700,
                    color: dot.isDone ? '#fff' : dot.isFuture ? 'var(--text-dim)' : 'var(--text)',
                    transition: 'all 0.15s',
                  }}>
                    {dot.isDone ? '✓' : dot.label}
                  </div>
                </button>
              ))}
            </div>

            {/* Weekly km bar */}
            {weekTarget && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 6 }}>
                  <span style={{ fontSize: 20, fontWeight: 900, letterSpacing: '-0.5px' }}>
                    {weekKm.toFixed(1)} <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>km</span>
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>target {weekTarget.min}–{weekTarget.max} km</span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${Math.min(100, (weekKm / weekTarget.max) * 100)}%` }} />
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                  {weekKm === 0 ? 'No km logged yet this week'
                    : weekKm < weekTarget.min ? `${(weekTarget.min - weekKm).toFixed(1)} km to minimum target`
                    : weekKm <= weekTarget.max ? '✓ On target this week'
                    : `${(weekKm - weekTarget.max).toFixed(1)} km over weekly ceiling`}
                  {weekStravaKm > 0 && <span style={{ marginLeft: 6, color: '#fc4c02', fontWeight: 600 }}>· {weekStravaKm.toFixed(1)} km via Strava</span>}
                </div>
              </>
            )}
          </div>

          {/* Weather card */}
          {weather ? (
            <div className="card" style={heatAdj && heatAdj.level !== 'none' ? { borderColor: heatAdj.color } : undefined}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: (heatAdj && heatAdj.level !== 'none') || editingCity ? 10 : 0 }}>
                <span style={{ fontSize: 28 }}>{weather.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>
                    {weather.tempC}°C
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6 }}>
                      feels {weather.feelsLikeC}°C · {weather.humidity}% humidity
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {weather.description}
                    {weather.locationName && <span style={{ marginLeft: 6, fontWeight: 600 }}>· {weather.locationName}</span>}
                  </div>
                </div>
                <button
                  onClick={() => setEditingCity(e => !e)}
                  style={{ background: 'none', border: 'none', fontSize: 12, color: 'var(--text-muted)', cursor: 'pointer', padding: '2px 6px', borderRadius: 6, flexShrink: 0 }}
                  title="Change location"
                >
                  change
                </button>
              </div>
              {heatAdj && heatAdj.level !== 'none' && (
                <div style={{ background: 'rgba(239,68,68,0.06)', border: `1px solid ${heatAdj.color}50`, borderRadius: 8, padding: '8px 12px', fontSize: 13, marginBottom: editingCity ? 10 : 0 }}>
                  <div style={{ fontWeight: 700, color: heatAdj.color }}>+{heatAdj.adjSecs}s/km added to pace targets</div>
                  <div style={{ marginTop: 4, color: 'var(--text-muted)', fontSize: 12 }}>{heatAdj.label}</div>
                </div>
              )}
              {editingCity && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Enter a town, village or city:</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      ref={cityInputRef}
                      type="text"
                      defaultValue={savedCity}
                      placeholder="e.g. Kesgrave, Shefford, London"
                      style={{
                        flex: 1, padding: '8px 10px', borderRadius: 'var(--radius-sm)',
                        border: `1.5px solid ${cityError ? 'var(--danger)' : 'var(--border)'}`,
                        background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13,
                      }}
                      onKeyDown={async e => { if (e.key === 'Enter') { const ok = await fetchByCity(cityInputRef.current?.value ?? ''); if (ok) setEditingCity(false) } }}
                    />
                    <button
                      className="btn btn-primary"
                      onClick={async () => { const ok = await fetchByCity(cityInputRef.current?.value ?? ''); if (ok) setEditingCity(false) }}
                      disabled={weatherLoading}
                      style={{ flexShrink: 0, fontSize: 13 }}
                    >
                      {weatherLoading ? '...' : 'Go'}
                    </button>
                  </div>
                  {cityError && <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 6 }}>Location not found — try a different name or check spelling</div>}
                </div>
              )}
            </div>
          ) : permissionDenied ? (
            <div className="card">
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>Enter your location for weather</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                Location access was blocked. Type your town or city to get heat-adjusted pace targets.
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  ref={cityInputRef}
                  type="text"
                  defaultValue={savedCity}
                  placeholder="e.g. Kesgrave, Shefford, London"
                  style={{
                    flex: 1, padding: '8px 10px', borderRadius: 'var(--radius-sm)',
                    border: `1.5px solid ${cityError ? 'var(--danger)' : 'var(--border)'}`,
                    background: 'var(--input-bg)', color: 'var(--text)', fontSize: 13,
                  }}
                  onKeyDown={e => { if (e.key === 'Enter') fetchByCity(cityInputRef.current?.value ?? '') }}
                />
                <button
                  className="btn btn-primary"
                  onClick={() => fetchByCity(cityInputRef.current?.value ?? '')}
                  disabled={weatherLoading}
                  style={{ flexShrink: 0, fontSize: 13 }}
                >
                  {weatherLoading ? '...' : 'Go'}
                </button>
              </div>
              {cityError && <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 6 }}>Location not found — try a different name or check spelling</div>}
            </div>
          ) : null}

          {/* Injury mode toggle */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
            <button
              onClick={onToggleInjuryMode}
              style={{
                background: injuryMode ? 'rgba(239,68,68,0.1)' : 'var(--card)',
                border: `1.5px solid ${injuryMode ? 'var(--danger)' : 'var(--border)'}`,
                borderRadius: 20,
                color: injuryMode ? 'var(--danger)' : 'var(--text-muted)',
                fontSize: 12,
                fontWeight: 700,
                padding: '6px 14px',
                cursor: 'pointer',
              }}
            >
              {injuryMode ? '🩹 Injury Mode ON — tap to resume' : '🩹 Pause for Injury'}
            </button>
          </div>

          {injuryMode && (
            <div style={{ background: 'rgba(239,68,68,0.07)', border: '1.5px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>⚠ Training Paused — Injury Mode</div>
              <div style={{ fontSize: 13, color: '#f87171' }}>Normal sessions replaced with recovery work. Tap the button above when ready to resume training.</div>
            </div>
          )}

          {showTimeTrialPrompt && (
            <div className="card" style={{ borderColor: 'var(--accent-2)', borderWidth: 2 }}>
              <div className="card-title" style={{ color: 'var(--accent-2)', marginBottom: 4 }}>⏱ Time Trial Recommended</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.6 }}>
                Your last 3 easy runs averaged RPE {avgEasyRPE}/10. Your aerobic fitness has improved — a time trial will recalibrate all your pace zones.
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)', marginBottom: 8 }}>How to run it</div>
              {[
                { icon: '📏', label: 'Distance', value: `5km or 10km${week < 20 ? ' (5km recommended before Week 20)' : ' (10km gives the most accurate result)'}` },
                { icon: '💥', label: 'Effort', value: '100% — treat it as a race from the gun, not a time trial jog' },
                { icon: '🗺️', label: 'Route', value: 'Flat, measured route — no traffic stops, no hills' },
                { icon: '🔥', label: 'Warm-up first', value: '10 min easy jog, then 4 × 100m strides with full recovery, rest 5 min' },
                { icon: '⚡', label: 'Pacing', value: 'Start controlled — aim for even or slightly negative splits, not a fast first km' },
                { icon: '📊', label: 'Afterwards', value: 'Log it in Progress → Time Trials — your pace zones will update automatically' },
              ].map(({ icon, label, value }) => (
                <div key={label} style={{ display: 'flex', gap: 10, padding: '7px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <span style={{ flexShrink: 0 }}>{icon}</span>
                  <div>
                    <span style={{ fontWeight: 700 }}>{label}:</span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: 4 }}>{value}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(rehabState.active && currentStageData ? (
            <div className="today-session-card" style={{ border: '2px solid rgba(239,68,68,0.4)' }}>
              <div className="tsc-header" style={{ background: 'rgba(239,68,68,0.08)', borderBottom: '1px solid rgba(239,68,68,0.15)' }}>
                <span style={{ fontSize: 16 }}>🏥</span>
                <span className="tsc-day" style={{ color: 'var(--danger)' }}>Rehab — Stage {rehabState.currentStage}</span>
                {loggedToday.length > 0 && (
                  <span className="badge badge-green" style={{ marginLeft: 'auto' }}>✓ Logged</span>
                )}
              </div>
              <div style={{ padding: '10px 14px 14px' }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{currentStageData.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>{currentStageData.summary}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: currentStageData.runningAllowed ? '#16a34a' : '#dc2626', marginBottom: 6 }}>
                  {currentStageData.runningAllowed ? '✓ Running allowed today' : '✗ No running today'}
                </div>
                {currentStageData.crossTrainingNote && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>{currentStageData.crossTrainingNote}</div>
                )}
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  Today's exercises: {currentStageData.exercises.length} listed in the Rehab tab
                </div>
                {onGoRehab && (
                  <button
                    onClick={onGoRehab}
                    style={{ padding: '10px 20px', background: 'var(--accent)', border: 'none', borderRadius: 10, color: 'white', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
                  >
                    Go to Rehab tab →
                  </button>
                )}
              </div>
            </div>
          ) : injuryDaySession ? (
            <div className="today-session-card" style={{ borderColor: 'var(--danger)' }}>
              <div className="tsc-header" style={{ background: 'rgba(239,68,68,0.08)', borderBottom: '1px solid rgba(239,68,68,0.15)' }}>
                <span style={{ fontSize: 16 }}>🩹</span>
                <span className="tsc-day" style={{ color: 'var(--danger)' }}>{todayName}'s Recovery</span>
                {loggedToday.length > 0 && (
                  <span className="badge badge-green" style={{ marginLeft: 'auto' }}>✓ Logged</span>
                )}
              </div>
              <div className="tsc-title">{injuryDaySession.title}</div>
              <div className="tsc-body">
                <ul className="session-items">
                  {injuryDaySession.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  <button className="btn btn-primary" onClick={onGoLog} style={{ flex: 1 }}>
                    + Log Session
                  </button>
                  <button
                    onClick={() => toggleCompletion(todayStr)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: 50, border: `2px solid ${todayMarkedComplete ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-sm)', background: todayMarkedComplete ? 'var(--accent-dim)' : 'var(--card)',
                      color: todayMarkedComplete ? 'var(--accent)' : 'var(--text-muted)',
                      fontSize: 20, cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0,
                    }}
                    title={todayMarkedComplete ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {todayMarkedComplete ? '✓' : '○'}
                  </button>
                </div>
              </div>
            </div>
          ) : null)}

          {isReturnWeek && returnDaySession && (
            <div className="today-session-card" style={{ border: '2px solid rgba(34,197,94,0.4)' }}>
              <div className="tsc-header" style={{ background: 'rgba(34,197,94,0.08)', borderBottom: '1px solid rgba(34,197,94,0.15)' }}>
                <span style={{ fontSize: 16 }}>🏃</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span className="tsc-day" style={{ color: '#16a34a' }}>Return Week</span>
                </div>
                <button
                  onClick={() => clearReturnWeek()}
                  style={{ fontSize: 11, color: 'var(--text-muted)', background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '3px 8px', cursor: 'pointer', flexShrink: 0 }}
                >Back to plan</button>
                {loggedToday.length > 0 && (
                  <span className="badge badge-green">✓ Logged</span>
                )}
              </div>
              <div style={{ padding: '8px 14px 4px', fontSize: 12, color: 'var(--text-muted)', background: 'rgba(34,197,94,0.04)' }}>
                First week back — sessions modified for safe Achilles return. Normal plan resumes next week.
              </div>
              <div className="tsc-title">{returnDaySession.title}</div>
              <div className="tsc-body">
                <ul className="session-items">
                  {returnDaySession.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  <button className="btn btn-primary" onClick={onGoLog} style={{ flex: 1 }}>
                    + Log Session
                  </button>
                  <button
                    onClick={() => toggleCompletion(todayStr)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      width: 50, border: `2px solid ${todayMarkedComplete ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-sm)', background: todayMarkedComplete ? 'var(--accent-dim)' : 'var(--card)',
                      color: todayMarkedComplete ? 'var(--accent)' : 'var(--text-muted)',
                      fontSize: 20, cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0,
                    }}
                    title={todayMarkedComplete ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {todayMarkedComplete ? '✓' : '○'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {!isReturnWeek && daySession ? (
            <div className="today-session-card">
              <div className="tsc-header">
                <span style={{ fontSize: 16 }}>{DAY_KEY_EMOJI[dayOverride ?? naturalDayKey]}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span className="tsc-day">{todayName}'s Session</span>
                  {dayOverride && (
                    <span style={{ fontSize: 11, color: 'var(--accent-2)', marginLeft: 8, fontWeight: 700 }}>
                      ↕ {ALL_PLAN_DAYS.find(d => d.key === dayOverride)?.label}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowSwapPicker(s => !s)}
                  style={{ fontSize: 12, color: showSwapPicker ? 'var(--accent)' : 'var(--text-muted)', background: 'none', border: `1px solid ${showSwapPicker ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 8, padding: '3px 8px', cursor: 'pointer', flexShrink: 0 }}
                >↕ Swap</button>
                {loggedToday.length > 0 && (
                  <span className="badge badge-green">✓ Logged</span>
                )}
              </div>
              {showSwapPicker && (
                <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Show a different day's session today:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {ALL_PLAN_DAYS.map(d => (
                      <button
                        key={d.key}
                        onClick={() => { setOverride(todayStr, dayOverride === d.key ? null : d.key); setShowSwapPicker(false) }}
                        style={{
                          fontSize: 12, fontWeight: 700,
                          color: dayOverride === d.key ? '#fff' : d.key === naturalDayKey ? 'var(--accent)' : 'var(--text-muted)',
                          background: dayOverride === d.key ? 'var(--accent)' : d.key === naturalDayKey ? 'var(--accent-dim)' : 'var(--card)',
                          border: `1.5px solid ${dayOverride === d.key ? 'var(--accent)' : d.key === naturalDayKey ? 'var(--accent)' : 'var(--border)'}`,
                          borderRadius: 8, padding: '5px 10px', cursor: 'pointer',
                        }}
                      >
                        {DAY_KEY_EMOJI[d.key]} {d.label}{d.key === naturalDayKey ? ' (today)' : ''}
                      </button>
                    ))}
                    {dayOverride && (
                      <button
                        onClick={() => { setOverride(todayStr, null); setShowSwapPicker(false) }}
                        style={{ fontSize: 12, color: 'var(--danger)', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '5px 10px', cursor: 'pointer' }}
                      >✕ Reset</button>
                    )}
                  </div>
                </div>
              )}
              <div className="tsc-title" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ flex: 1 }}>{lightMode ? getLightSession(String(daySession.key)).title : daySession.session.title}</span>
                <button
                  onClick={() => setLightMode(m => !m)}
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: lightMode ? '#fff' : '#f59e0b',
                    background: lightMode ? '#f59e0b' : 'rgba(245,158,11,0.1)',
                    border: '1px solid rgba(245,158,11,0.4)',
                    borderRadius: 12,
                    padding: '3px 10px',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >{lightMode ? '⚡ Light Mode' : 'Not feeling 100%?'}</button>
              </div>
              <div className="tsc-body">
                <button
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 13, marginBottom: 10, padding: 0 }}
                  onClick={() => setExpandedSession(e => !e)}
                >
                  {expandedSession ? '▲ Hide details' : '▼ Show details'}
                </button>
                {expandedSession && (
                  <>
                    {lightMode && (
                      <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, padding: '8px 12px', marginBottom: 10, fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>
                        ⚡ Light Mode — scaled-down session
                      </div>
                    )}
                    <ul className="session-items">
                      {lightMode
                        ? getLightSession(String(daySession.key)).items.map((item, i) => <li key={i}>{item}</li>)
                        : daySession.session.items.map((item, i) => (
                            <SessionItem key={i} item={item} phase={phase} logs={logs} calibratedZones={calibratedZones} heatAdjSecs={heatAdjSecs} />
                          ))
                      }
                    </ul>
                  </>
                )}
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  <button className="btn btn-primary" onClick={onGoLog} style={{ flex: 1 }}>
                    + Log Session
                  </button>
                  <button
                    onClick={() => toggleCompletion(todayStr)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 50,
                      border: `2px solid ${todayMarkedComplete ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-sm)',
                      background: todayMarkedComplete ? 'var(--accent-dim)' : 'var(--card)',
                      color: todayMarkedComplete ? 'var(--accent)' : 'var(--text-muted)',
                      fontSize: 20,
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                      flexShrink: 0,
                    }}
                    title={todayMarkedComplete ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {todayMarkedComplete ? '✓' : '○'}
                  </button>
                </div>
              </div>
            </div>
          ) : (!isReturnWeek && (
            <div className="card">
              <div style={{ textAlign: 'center', padding: '8px 0', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>😴</div>
                <div>Rest day — recovery is part of training</div>
              </div>
            </div>
          ))}


          {calibratedZones ? (
            <div className="card" style={{ borderColor: 'var(--accent-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>Your Pace Zones</div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {heatAdjSecs > 0 && <span style={{ fontSize: 11, fontWeight: 700, color: heatAdj!.color }}>🌡 Heat adj.</span>}
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent-2)' }}>↑ Recalibrated</span>
                </div>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>
                From your {calibratedZones.basedOnDistanceKm}km trial · Predicted 10K: {formatTime(calibratedZones.predicted10KMins * 60)}
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {[
                  { label: 'Easy Run',  value: fmtPaceRange(calibratedZones.easy.min + heatAdjSecs, calibratedZones.easy.max + heatAdjSecs),         color: 'var(--accent)' },
                  { label: 'Tempo',     value: fmtPaceRange(calibratedZones.tempo.min + heatAdjSecs, calibratedZones.tempo.max + heatAdjSecs),       color: 'var(--warn)' },
                  { label: 'Intervals', value: fmtPaceRange(calibratedZones.interval.min + heatAdjSecs, calibratedZones.interval.max + heatAdjSecs), color: 'var(--accent-2)' },
                  { label: 'Race Pace', value: formatPace(calibratedZones.racePace + heatAdjSecs),                                                    color: '#f472b6' },
                ].map(p => (
                  <div key={p.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{p.label}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: p.color }}>{p.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : paceInfo ? (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div className="card-title" style={{ marginBottom: 0 }}>Phase {phase?.number} Pace Guide</div>
                {heatAdjSecs > 0 && <span style={{ fontSize: 11, fontWeight: 700, color: heatAdj!.color }}>🌡 Heat adj.</span>}
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {[
                  { label: 'Easy Run', value: applyHeatToStr(paceInfo.easy, heatAdjSecs), color: 'var(--accent)' },
                  ...(paceInfo.tempo !== '—' ? [{ label: 'Tempo', value: applyHeatToStr(paceInfo.tempo, heatAdjSecs), color: 'var(--warn)' }] : []),
                  ...(paceInfo.interval !== '—' ? [{ label: 'Intervals', value: applyHeatToStr(paceInfo.interval, heatAdjSecs), color: 'var(--accent-2)' }] : []),
                  ...(paceInfo.racePace !== '—' ? [{ label: 'Race Pace', value: applyHeatToStr(paceInfo.racePace, heatAdjSecs), color: '#f472b6' }] : []),
                ].map(p => (
                  <div key={p.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{p.label}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: p.color }}>{p.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {nextBenchmark && (
            <div className="card blue-border">
              <div className="card-title">Next Benchmark</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ fontSize: 28 }}>🎯</div>
                <div>
                  <div style={{ fontWeight: 700 }}>{nextBenchmark.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Week {nextBenchmark.week} · {nextBenchmark.target}</div>
                </div>
                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-2)' }}>{nextBenchmark.week - week}</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>weeks away</div>
                </div>
              </div>
            </div>
          )}

          {loggedToday.length > 0 && (
            <div className="card">
              <div className="card-title">Logged Today</div>
              {loggedToday.map(log => (
                <div key={log.id} className="log-item" style={{ marginBottom: 6 }}>
                  <div className="log-icon">🏃</div>
                  <div className="log-meta">
                    <div className="log-title">{log.sessionType}</div>
                    <div className="log-sub">
                      {log.distanceKm ? `${log.distanceKm} km` : ''}
                      {log.distanceKm && log.durationMins ? ' · ' : ''}
                      {log.durationMins ? `${log.durationMins} min` : ''}
                    </div>
                  </div>
                  {log.injuryFlag && (
                    <span style={{ fontSize: 18 }} title="Injury flag">⚠️</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className="shin-warning">
        <div className="sw-title">Shin Splint Protocol</div>
        <ul>
          <li>Never increase weekly distance by more than 10%</li>
          <li>Calf raises every Wed & Thu — non-negotiable</li>
          <li>Shin pain? Drop volume 50%, substitute skip/bike</li>
        </ul>
      </div>
    </div>
  )
}
