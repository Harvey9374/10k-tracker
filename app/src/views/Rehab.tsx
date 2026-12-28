import { useState, useMemo } from 'react'
import { useRehab } from '../hooks/useRehab'
import { usePlanControl, useReturnWeek } from '../hooks/useStore'
import { REHAB_EXERCISES, MEDICAL_DISCLAIMER } from '../data/rehabProtocols'
import { RACE_DATE, TOTAL_WEEKS, getWeekNumber } from '../data/plan'
import type { RehabExercise } from '../types'
import RehabCheckin from '../components/RehabCheckin'
import RehabReadinessTest from '../components/RehabReadinessTest'

// ─── Exercise card ────────────────────────────────────────────────────────────

function ExerciseCard({ ex }: { ex: RehabExercise }) {
  const [open, setOpen] = useState(false)
  const [imgError, setImgError] = useState(false)

  const doseStr = ex.reps
    ? `${ex.sets} × ${ex.reps} reps`
    : `${ex.sets} × ${ex.holdSecs}s hold`
  const freqStr = ex.frequencyPerDay
    ? `${ex.frequencyPerDay}× per day`
    : ex.frequencyPerWeek
    ? `${ex.frequencyPerWeek}× per week`
    : ''

  return (
    <div style={{
      background: 'var(--card)',
      border: '1px solid var(--border)',
      borderRadius: 14,
      marginBottom: 12,
      overflow: 'hidden',
    }}>
      {!imgError ? (
        <img
          src={ex.image}
          alt={ex.imageAlt}
          onError={() => setImgError(true)}
          style={{ width: '100%', height: 160, objectFit: 'cover', display: 'block' }}
        />
      ) : (
        <div style={{
          width: '100%', height: 100,
          background: 'var(--surface)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 4,
        }}>
          <span style={{ fontSize: 28 }}>🏋️</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{ex.name}</span>
        </div>
      )}

      <div style={{ padding: '12px 14px' }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)', marginBottom: 2 }}>{ex.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{ex.purpose}</div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', background: 'var(--accent-dim)', borderRadius: 8, padding: '3px 10px' }}>{doseStr}</span>
          {ex.tempo && <span style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 8, padding: '3px 10px' }}>{ex.tempo}</span>}
          {freqStr && <span style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 8, padding: '3px 10px' }}>{freqStr}</span>}
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
          Rest: {ex.restSecs}s between sets
        </div>

        <div style={{
          fontSize: 12, color: 'var(--text-muted)', background: 'var(--surface)',
          borderRadius: 8, padding: '8px 10px', marginBottom: 8,
          borderLeft: '3px solid var(--accent-2)',
        }}>
          {ex.painGuidance}
        </div>

        <button
          onClick={() => setOpen(o => !o)}
          style={{
            fontSize: 13, color: 'var(--accent)', background: 'none', border: 'none',
            cursor: 'pointer', padding: 0, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4,
          }}
        >
          {open ? '▲ Hide instructions' : '▼ Show instructions'}
        </button>

        {open && (
          <div style={{ marginTop: 10 }}>
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7 }}>
              {ex.instructions.map((step, i) => <li key={i}>{step}</li>)}
            </ol>
            {ex.commonMistakes.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#ef4444', marginBottom: 4 }}>Common mistakes</div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  {ex.commonMistakes.map((m, i) => <li key={i}>{m}</li>)}
                </ul>
              </div>
            )}
            <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
              <span style={{ fontWeight: 700 }}>Progression: </span>{ex.loadProgression}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Red flags panel ──────────────────────────────────────────────────────────

function RedFlagsPanel({ flags }: { flags: string[] }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '10px 14px', marginBottom: 16 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: 0 }}
      >
        <span style={{ fontSize: 16 }}>🚨</span>
        <span style={{ fontWeight: 700, fontSize: 14, color: '#ef4444' }}>Red flags — seek medical help if any apply</span>
        <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: 12 }}>{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <ul style={{ margin: '10px 0 0 0', paddingLeft: 18, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.7 }}>
          {flags.map((f, i) => <li key={i}>{f}</li>)}
        </ul>
      )}
    </div>
  )
}

// ─── Main view ────────────────────────────────────────────────────────────────

export default function Rehab() {
  const {
    state,
    protocol,
    currentStageData,
    daysInRehab,
    daysInStage,
    walkRunSession,
    endRehab,
    submitCheckin,
    todayCheckin,
    flares,
    recentCheckins,
    submitTestAttempt,
    testAttempts,
  } = useRehab()

  const { weekOffset, pausedAt, resume, adjustWeeks } = usePlanControl()
  const { startReturnWeek } = useReturnWeek()
  const todayStr = new Date().toISOString().slice(0, 10)
  const [confirmEnd, setConfirmEnd] = useState(false)
  const [confirmMerge, setConfirmMerge] = useState(false)
  const [confirmReturn, setConfirmReturn] = useState(false)
  const [weeksBack, setWeeksBack] = useState(3)

  const mergeInfo = useMemo(() => {
    const today = new Date()
    const weeksToRace = Math.ceil((RACE_DATE.getTime() - today.getTime()) / (7 * 24 * 60 * 60 * 1000))
    const resumeWeek = getWeekNumber(today, weekOffset, pausedAt)
    const weeksRemaining = Math.max(0, TOTAL_WEEKS - resumeWeek)
    // Sub-45 needs ~16+ weeks of quality training from a reasonable base
    const readinessLabel =
      weeksToRace >= 24 ? 'On track for sub-45' :
      weeksToRace >= 16 ? 'Achievable with consistent training' :
      weeksToRace >= 10 ? 'Tight but possible' :
      'Goal may need revisiting'
    const readinessColour =
      weeksToRace >= 24 ? '#16a34a' :
      weeksToRace >= 16 ? '#d97706' :
      '#dc2626'
    return { weeksToRace, resumeWeek, weeksRemaining, readinessLabel, readinessColour }
  }, [weekOffset, pausedAt])

  const stage5Passed = state.currentStage === protocol?.stages.length &&
    testAttempts.some(t => t.fromStage === (protocol?.stages.length ?? 5) && t.passed)

  if (!state.active || !protocol || !currentStageData) {
    return (
      <div className="view" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏥</div>
          <div>No active rehab programme.</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>Start one from the Plan tab.</div>
        </div>
      </div>
    )
  }

  const exercises = currentStageData.exercises.map(id => REHAB_EXERCISES[id]).filter(Boolean)

  return (
    <div className="view">
      {/* Stage banner */}
      <div style={{
        background: 'var(--accent-dim)',
        border: '1px solid var(--accent)',
        borderRadius: 14,
        padding: '14px 16px',
        marginBottom: 16,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--accent)', marginBottom: 2 }}>
              Stage {state.currentStage} of {protocol.stages.length}
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>{currentStageData.name}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{currentStageData.summary}</div>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)' }}>{daysInRehab}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>days total</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginTop: 4 }}>{daysInStage}</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase' }}>in this stage</div>
          </div>
        </div>
      </div>

      {/* Running status */}
      <div style={{
        background: currentStageData.runningAllowed ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.06)',
        border: `1px solid ${currentStageData.runningAllowed ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.25)'}`,
        borderRadius: 12,
        padding: '10px 14px',
        marginBottom: 16,
        fontSize: 13,
      }}>
        <span style={{ fontWeight: 700, color: currentStageData.runningAllowed ? '#16a34a' : '#dc2626' }}>
          {currentStageData.runningAllowed ? '✓ Running allowed' : '✗ No running this stage'}
        </span>
        {currentStageData.runningNote && (
          <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>{currentStageData.runningNote}</div>
        )}
        {currentStageData.crossTrainingNote && (
          <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>{currentStageData.crossTrainingNote}</div>
        )}
      </div>

      {/* Walk-run session */}
      {walkRunSession && (
        <div style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '12px 14px',
          marginBottom: 16,
        }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>🏃 Today's walk-run session</div>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)', marginBottom: 4 }}>
            {walkRunSession.rounds} × {walkRunSession.runMins} min run + {walkRunSession.walkMins} min walk
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            Total: ~{walkRunSession.totalMins} minutes
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 8, padding: '8px 10px' }}>
            {walkRunSession.progressionRule}
          </div>
        </div>
      )}

      {/* Morning check-in */}
      <div style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '12px 14px',
        marginBottom: 16,
      }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>📋 Morning check-in</div>
        <RehabCheckin
          onSubmit={submitCheckin}
          existingCheckin={todayCheckin}
          date={todayStr}
        />
      </div>

      {/* Progression test */}
      <div style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '12px 14px',
        marginBottom: 16,
      }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>✅ Am I ready to progress?</div>
        <RehabReadinessTest
          test={currentStageData.progressionTest}
          currentStage={state.currentStage}
          totalStages={protocol.stages.length}
          recentCheckins={recentCheckins}
          onSubmit={submitTestAttempt}
          lastAttempt={testAttempts.filter(t => t.fromStage === state.currentStage).slice(-1)[0] ?? null}
        />
      </div>

      {/* Flare history */}
      {flares.length > 0 && (
        <div style={{
          background: 'var(--card)',
          border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 12,
          padding: '12px 14px',
          marginBottom: 16,
        }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8, color: '#dc2626' }}>⚠️ Flare log</div>
          {flares.slice(-5).reverse().map((f, i) => (
            <div key={i} style={{ fontSize: 12, color: 'var(--text-muted)', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontWeight: 700 }}>{f.date}</span> — Pain {f.morningPain}/10 · {f.action === 'stage_drop' ? '⬇️ Stage dropped' : '📉 Volume cut 50%'}
            </div>
          ))}
        </div>
      )}

      {/* Red flags */}
      <RedFlagsPanel flags={protocol.redFlags} />

      {/* Exercises */}
      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>Today's exercises</div>
      {exercises.map(ex => <ExerciseCard key={ex.id} ex={ex} />)}

      {/* Medical disclaimer */}
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', margin: '16px 0 8px', fontStyle: 'italic' }}>
        {MEDICAL_DISCLAIMER}
      </div>

      {/* Stage 5 complete — plan re-merge */}
      {stage5Passed && (
        <div style={{
          background: 'rgba(34,197,94,0.07)',
          border: '2px solid rgba(34,197,94,0.4)',
          borderRadius: 14,
          padding: '16px',
          marginBottom: 16,
        }}>
          <div style={{ fontWeight: 800, fontSize: 16, color: '#16a34a', marginBottom: 4 }}>
            🎉 Rehab Complete — Ready to Return
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.6 }}>
            You've passed all stage progressions. Here's your plan re-entry summary:
          </div>
          {[
            { label: 'Resume at plan week', value: `Week ${mergeInfo.resumeWeek}` },
            { label: 'Weeks remaining in plan', value: `${mergeInfo.weeksRemaining} weeks` },
            { label: 'Weeks to race day', value: `${mergeInfo.weeksToRace} weeks` },
            { label: 'Sub-45 readiness', value: mergeInfo.readinessLabel, colour: mergeInfo.readinessColour },
          ].map(({ label, value, colour }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>{label}</span>
              <span style={{ fontWeight: 700, color: colour ?? 'var(--text)' }}>{value}</span>
            </div>
          ))}
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10, marginBottom: 14, lineHeight: 1.5 }}>
            Your plan counter was frozen during rehab, so you'll pick up exactly where you left off.
            Expect to run at 70–80% of previous volume in week 1 back — your aerobic base is still there.
          </div>
          {!confirmMerge ? (
            <button
              onClick={() => setConfirmMerge(true)}
              style={{ width: '100%', padding: '12px', background: '#16a34a', border: 'none', borderRadius: 10, color: 'white', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}
            >
              Return to full plan →
            </button>
          ) : (
            <div>
              <div style={{ fontWeight: 700, marginBottom: 8 }}>Resume training at Week {mergeInfo.resumeWeek}?</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => { endRehab(); resume(); setConfirmMerge(false) }}
                  style={{ flex: 1, padding: '10px', background: '#16a34a', border: 'none', borderRadius: 10, color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                >
                  Yes, return to plan
                </button>
                <button
                  onClick={() => setConfirmMerge(false)}
                  style={{ flex: 1, padding: '10px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                >
                  Not yet
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Return to Training */}
      <div style={{ marginTop: 16 }}>
        {!confirmReturn ? (
          <button
            onClick={() => setConfirmReturn(true)}
            style={{ width: '100%', padding: '12px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.5)', borderRadius: 12, color: '#16a34a', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
          >
            Return to Training →
          </button>
        ) : (
          <div style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 12, padding: '14px' }}>
            <div style={{ fontWeight: 700, color: '#16a34a', marginBottom: 6 }}>Return to Training</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
              This ends rehab and resumes the plan. Roll the plan back to match where your fitness actually is.
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Weeks to roll back</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button onClick={() => setWeeksBack(w => Math.max(1, w - 1))} style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', fontSize: 18, cursor: 'pointer' }}>−</button>
                <span style={{ fontWeight: 700, fontSize: 20, minWidth: 24, textAlign: 'center' }}>{weeksBack}</span>
                <button onClick={() => setWeeksBack(w => Math.min(12, w + 1))} style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', fontSize: 18, cursor: 'pointer' }}>+</button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>weeks</span>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, padding: '8px', background: 'var(--surface)', borderRadius: 8 }}>
              Your first 7 days back will show modified easy sessions — no intervals or tempo until your Achilles adapts.
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => {
                  endRehab()
                  resume()
                  adjustWeeks(weeksBack)
                  startReturnWeek()
                  setConfirmReturn(false)
                }}
                style={{ flex: 1, padding: '10px', background: '#16a34a', border: 'none', borderRadius: 10, color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
              >
                Let's go
              </button>
              <button
                onClick={() => setConfirmReturn(false)}
                style={{ flex: 1, padding: '10px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* End rehab */}
      <div style={{ marginTop: 10, marginBottom: 32 }}>
        {!confirmEnd ? (
          <button
            onClick={() => setConfirmEnd(true)}
            style={{ width: '100%', padding: '10px', background: 'none', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, color: '#ef4444', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
          >
            End rehab programme (no week adjustment)
          </button>
        ) : (
          <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '14px' }}>
            <div style={{ fontWeight: 700, color: '#dc2626', marginBottom: 8 }}>Are you sure?</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>This will end the rehab programme and resume the normal training plan without rolling back weeks.</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => { endRehab(); setConfirmEnd(false) }}
                style={{ flex: 1, padding: '10px', background: '#ef4444', border: 'none', borderRadius: 10, color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
              >
                Yes, end rehab
              </button>
              <button
                onClick={() => setConfirmEnd(false)}
                style={{ flex: 1, padding: '10px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
