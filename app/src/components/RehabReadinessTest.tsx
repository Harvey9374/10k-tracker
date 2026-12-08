import { useState } from 'react'
import type { RehabProgressionTest, CheckIn } from '../types'

interface Props {
  test: RehabProgressionTest
  currentStage: number
  totalStages: number
  recentCheckins: CheckIn[]
  onSubmit: (values: Record<string, number | boolean>) => { passed: boolean }
  lastAttempt: { date: string; passed: boolean; values: Record<string, number | boolean> } | null
}

export default function RehabReadinessTest({ test, currentStage, totalStages, recentCheckins, onSubmit, lastAttempt }: Props) {
  const [values, setValues] = useState<Record<string, number | boolean>>(() => {
    const init: Record<string, number | boolean> = {}
    test.inputFields.forEach(f => { init[f.key] = f.type === 'boolean' ? false : 0 })
    return init
  })
  const [result, setResult] = useState<{ passed: boolean } | null>(null)
  const [submitted, setSubmitted] = useState(false)

  if (currentStage >= totalStages) {
    return (
      <div style={{ textAlign: 'center', padding: '12px 0', color: '#16a34a', fontWeight: 700, fontSize: 14 }}>
        🎉 You have completed all rehab stages!
      </div>
    )
  }

  const handleSubmit = () => {
    const r = onSubmit(values)
    setResult(r)
    setSubmitted(true)
  }

  const setValue = (key: string, val: number | boolean) => {
    setValues(prev => ({ ...prev, [key]: val }))
  }

  // recentCheckins used by evaluate functions via onSubmit — passed through for completeness
  void recentCheckins

  return (
    <div>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, background: 'var(--surface)', borderRadius: 8, padding: '8px 10px' }}>
        {test.description}
      </div>

      {!submitted ? (
        <>
          {test.inputFields.map(field => (
            <div key={field.key} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                {field.label}
                {field.unit && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> ({field.unit})</span>}
              </div>

              {field.type === 'boolean' ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  {([{ label: 'Yes', val: true }, { label: 'No', val: false }] as const).map(opt => {
                    const active = values[field.key] === opt.val
                    return (
                      <button
                        key={opt.label}
                        onClick={() => setValue(field.key, opt.val)}
                        style={{
                          flex: 1, padding: '10px', borderRadius: 10, fontWeight: 700, fontSize: 14,
                          cursor: 'pointer',
                          border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                          background: active ? 'var(--accent-dim)' : 'var(--card)',
                          color: active ? 'var(--accent)' : 'var(--text-muted)',
                        }}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
                    <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)' }}>
                      {values[field.key] as number}
                      {field.unit ? ` ${field.unit}` : ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={
                      field.unit === 'reps' || field.unit === 'hops' || field.unit === 'sessions' ? 30
                        : field.unit === 'days' ? 10
                        : field.unit === 'mins' ? 60
                        : 10
                    }
                    value={values[field.key] as number}
                    onChange={e => setValue(field.key, Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--accent)', height: 6 }}
                  />
                </div>
              )}
            </div>
          ))}

          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, fontStyle: 'italic' }}>
            Pass criteria: {test.passCriteria}
          </div>

          <button
            onClick={handleSubmit}
            style={{
              width: '100%', padding: '12px', background: 'var(--accent)', border: 'none',
              borderRadius: 12, color: 'white', fontWeight: 700, fontSize: 15, cursor: 'pointer',
            }}
          >
            Run test
          </button>
        </>
      ) : (
        <div>
          {result?.passed ? (
            <div style={{
              background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)',
              borderRadius: 12, padding: '14px',
            }}>
              <div style={{ fontWeight: 800, color: '#16a34a', fontSize: 16, marginBottom: 4 }}>✓ Test passed!</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                You have progressed to Stage {currentStage + 1}. Well done — take it steady with the new exercises.
              </div>
            </div>
          ) : (
            <div style={{
              background: 'rgba(234,88,12,0.06)', border: '1px solid rgba(234,88,12,0.3)',
              borderRadius: 12, padding: '14px',
            }}>
              <div style={{ fontWeight: 800, color: '#ea580c', fontSize: 16, marginBottom: 4 }}>Not yet — keep building</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
                You didn't meet all the criteria this time. Continue the current stage and try again in 3–5 days.
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 8, padding: '8px 10px' }}>
                Pass criteria: {test.passCriteria}
              </div>
            </div>
          )}

          <button
            onClick={() => { setSubmitted(false); setResult(null) }}
            style={{
              marginTop: 10, width: '100%', padding: '10px', background: 'none',
              border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-muted)',
              fontSize: 13, cursor: 'pointer',
            }}
          >
            Retry test
          </button>
        </div>
      )}

      {lastAttempt && !submitted && (
        <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
          Last attempt: {lastAttempt.date} — {lastAttempt.passed ? '✓ Passed' : '✗ Not yet'}
        </div>
      )}
    </div>
  )
}
