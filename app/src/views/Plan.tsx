import { useState } from 'react'
import { PHASES, getWeekNumber, getPhase, PACE_GUIDE } from '../data/plan'
import { useRehab } from '../hooks/useRehab'
import { MEDICAL_DISCLAIMER } from '../data/rehabProtocols'
import type { Phase } from '../types'

function DaySection({ day, title, items, type, defaultOpen }: {
  day: string; title: string; items: string[]; type: string; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen ?? false)
  return (
    <div className="day-row">
      <div className="day-header" onClick={() => setOpen(o => !o)}>
        <div className={`day-dot ${type}`} />
        <div className="day-name">{day}</div>
        <div className="day-subtitle" style={{ maxWidth: '55%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</div>
        <div className={`day-chevron ${open ? 'open' : ''}`}>▼</div>
      </div>
      {open && (
        <div className="day-body">
          <ul className="session-items">
            {items.map((item, i) => (
              <li key={i} style={item === '' ? { padding: '4px 0', border: 'none' } : {}}>
                {item || <>&nbsp;</>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function PhaseCard({ phase, isCurrent }: { phase: Phase; isCurrent: boolean }) {
  const [showStrength, setShowStrength] = useState(false)
  const dayTypes: Record<string, string> = {
    monday: 'run', tuesday: 'strength', wednesday: 'conditioning',
    thursday: 'recovery', friday: 'run', weekend: 'run',
  }
  const days = [
    { key: 'monday', label: 'Monday', session: phase.monday },
    { key: 'tuesday', label: 'Tuesday', session: phase.tuesday },
    { key: 'wednesday', label: 'Wednesday', session: phase.wednesday },
    { key: 'thursday', label: 'Thursday', session: phase.thursday },
    { key: 'friday', label: 'Friday', session: phase.friday },
    { key: 'weekend', label: 'Weekend', session: phase.weekend },
  ]

  return (
    <div>
      {/* Phase header */}
      <div className={`phase-hero ${isCurrent ? 'accent-border' : ''}`}>
        <div className="ph-top">
          <div className="ph-number">{phase.number}</div>
          <div className="ph-info">
            <div className="ph-name">{phase.name}</div>
            <div className="ph-date">{phase.dateRange} · {phase.weeks}</div>
          </div>
          {isCurrent && <span className="badge badge-green">Current</span>}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10 }}>{phase.focus}</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)' }}>Target: {phase.weeklyTarget}</div>
      </div>

      {/* Pace guide */}
      <div className="card" style={{ marginBottom: 10 }}>
        <div className="card-title">Pace Guide</div>
        {phase.paceGuide.map(p => (
          <div key={p.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
            <span style={{ color: 'var(--text-muted)' }}>{p.label}</span>
            <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{p.pace}</span>
          </div>
        ))}
      </div>

      {/* Weekly sessions */}
      <div style={{ marginBottom: 10 }}>
        {days.map(({ key, label, session }) => (
          <DaySection
            key={key}
            day={label}
            title={session.title}
            items={session.items}
            type={dayTypes[key]}
          />
        ))}
      </div>

      {/* Strength circuit */}
      {phase.strengthCircuit && phase.strengthCircuit.length > 0 && (
        <div className="card">
          <div
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
            onClick={() => setShowStrength(s => !s)}
          >
            <div className="card-title" style={{ marginBottom: 0 }}>💪 Strength Circuit</div>
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{showStrength ? '▲ Hide' : '▼ Show'}</span>
          </div>
          {showStrength && (
            <div style={{ marginTop: 12 }}>
              {phase.strengthCircuit.map((line, i) => (
                <div key={i} style={{
                  fontSize: 13,
                  color: line.startsWith('A.') || line.startsWith('B.') ? 'var(--text)' : line === '' ? 'transparent' : 'var(--text-muted)',
                  fontWeight: line.startsWith('A.') || line.startsWith('B.') ? 700 : 400,
                  padding: line === '' ? '4px 0' : '3px 0',
                  letterSpacing: line.startsWith('A.') || line.startsWith('B.') ? '0.3px' : 0,
                }}>
                  {line || ' '}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Phase notes */}
      {phase.notes && phase.notes.length > 0 && (
        <div className="card">
          <div className="card-title">Phase Notes</div>
          {phase.notes.map((note, i) => (
            <div key={i} style={{ fontSize: 13, color: 'var(--text-muted)', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
              {note}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function Plan() {
  const week = getWeekNumber()
  const currentPhase = getPhase(week)
  const [selectedPhase, setSelectedPhase] = useState(currentPhase?.number ?? 1)
  const { state: rehabState, startRehab } = useRehab()
  const [showInjuryModal, setShowInjuryModal] = useState(false)
  const [selectedInjury, setSelectedInjury] = useState<'achilles' | 'shins' | null>(null)
  const [confirmStart, setConfirmStart] = useState(false)

  const phase = PHASES.find(p => p.number === selectedPhase)!
  const isCurrent = currentPhase?.number === selectedPhase

  return (
    <div className="view">
      {/* Rehab active banner */}
      {rehabState.active && (
        <div style={{
          background: 'rgba(239,68,68,0.08)',
          border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 12,
          padding: '10px 14px',
          marginBottom: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          <span style={{ fontSize: 20 }}>🏥</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#dc2626' }}>Rehab programme active</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {rehabState.injuryType === 'achilles' ? 'Achilles tendinopathy' : 'Shin splints'} · Stage {rehabState.currentStage} · Plan paused
            </div>
          </div>
        </div>
      )}

      {/* Phase selector */}
      <div className="phase-tabs">
        {PHASES.map(p => (
          <button
            key={p.number}
            className={`phase-tab ${selectedPhase === p.number ? 'active' : ''}`}
            onClick={() => setSelectedPhase(p.number)}
          >
            Phase {p.number}: {p.name}
          </button>
        ))}
      </div>

      <PhaseCard phase={phase} isCurrent={isCurrent} />

      {/* Full pace guide table */}
      <div className="card">
        <div className="card-title">Full Pace Guide (All Phases)</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                {['Session', 'Phase 1', 'Phase 2', 'Phase 3', 'Phase 4'].map(h => (
                  <th key={h} style={{ padding: '6px 8px', textAlign: h === 'Session' ? 'left' : 'center', color: 'var(--text-muted)', fontWeight: 600, borderBottom: '1px solid var(--border)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Easy', key: 'easy' as const },
                { label: 'Tempo', key: 'tempo' as const },
                { label: 'Intervals', key: 'interval' as const },
                { label: 'Race pace', key: 'racePace' as const },
              ].map(row => (
                <tr key={row.key}>
                  <td style={{ padding: '8px 8px', color: 'var(--text-muted)', fontWeight: 600 }}>{row.label}</td>
                  {PACE_GUIDE.map(pg => (
                    <td key={pg.phase} style={{ padding: '8px 8px', textAlign: 'center', color: pg[row.key] === '—' ? 'var(--text-dim)' : 'var(--accent)', fontWeight: 700, borderBottom: '1px solid var(--border)' }}>
                      {pg[row.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Key principles */}
      <div className="card">
        <div className="card-title">Key Principles</div>
        {[
          'Easy runs must actually be easy. Most people run them too fast.',
          'Strength work is not optional. Single-leg stability reduces re-injury risk.',
          'Sleep and nutrition matter as much as the sessions. Recovery is slower at 42.',
          'Consistency over any individual session. A 40-min run beats a skipped 70-min run.',
          'Never try to make up a missed session. Move to the next scheduled session.',
          'Aim for 150–160g protein/day. Don\'t run fasted for Phase 3 & 4 quality sessions.',
        ].map((p, i) => (
          <div key={i} style={{ fontSize: 13, color: 'var(--text-muted)', padding: '7px 0', borderBottom: '1px solid var(--border)', display: 'flex', gap: 8 }}>
            <span style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
            <span>{p}</span>
          </div>
        ))}
      </div>

      {/* Injury rehab button */}
      {!rehabState.active && (
        <button
          onClick={() => setShowInjuryModal(true)}
          style={{
            width: '100%', marginTop: 12, padding: '14px',
            background: 'none',
            border: '1px solid rgba(239,68,68,0.4)',
            borderRadius: 12,
            color: '#ef4444',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          🏥 Start injury rehab programme
        </button>
      )}

      {/* Injury selection modal */}
      {showInjuryModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            background: 'var(--card)',
            borderRadius: '20px 20px 0 0',
            padding: '24px 20px 32px',
            width: '100%',
            maxWidth: 480,
            maxHeight: '90vh',
            overflowY: 'auto',
          }}>
            <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 6 }}>Start rehab programme</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
              Select your injury. The normal plan will be paused and a stage-by-stage rehab protocol will begin.
            </div>

            <div style={{
              background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 10, padding: '10px 14px', marginBottom: 20, fontSize: 12, color: 'var(--text-muted)',
            }}>
              <span style={{ fontWeight: 700, color: '#dc2626' }}>⚠️ Seek medical help first if: </span>
              sudden pop or snap, gap in the tendon, cannot do a single-leg heel raise, bruising, pain at one bony spot on the shin, swelling getting worse, or night pain.
            </div>

            {([
              { key: 'achilles' as const, label: 'Achilles tendinopathy', subtitle: 'Mid-portion Achilles pain, worse in the morning and with activity', icon: '🦶' },
              { key: 'shins' as const, label: 'Shin splints', subtitle: 'Medial tibial stress syndrome — pain along the inner shin', icon: '🦵' },
            ]).map(opt => (
              <button
                key={opt.key}
                onClick={() => setSelectedInjury(opt.key)}
                style={{
                  width: '100%', textAlign: 'left', padding: '14px',
                  borderRadius: 12, marginBottom: 10, cursor: 'pointer',
                  border: `2px solid ${selectedInjury === opt.key ? 'var(--accent)' : 'var(--border)'}`,
                  background: selectedInjury === opt.key ? 'var(--accent-dim)' : 'var(--surface)',
                  display: 'flex', gap: 12, alignItems: 'flex-start',
                }}
              >
                <span style={{ fontSize: 24 }}>{opt.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: selectedInjury === opt.key ? 'var(--accent)' : 'var(--text)' }}>{opt.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{opt.subtitle}</div>
                </div>
              </button>
            ))}

            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', margin: '12px 0', textAlign: 'center' }}>
              {MEDICAL_DISCLAIMER}
            </div>

            {!confirmStart ? (
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button
                  onClick={() => { setShowInjuryModal(false); setSelectedInjury(null) }}
                  style={{ flex: 1, padding: '12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-muted)', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  disabled={!selectedInjury}
                  onClick={() => setConfirmStart(true)}
                  style={{
                    flex: 2, padding: '12px',
                    background: selectedInjury ? 'var(--accent)' : 'var(--border)',
                    border: 'none', borderRadius: 10,
                    color: selectedInjury ? 'white' : 'var(--text-muted)',
                    fontWeight: 700, fontSize: 14, cursor: selectedInjury ? 'pointer' : 'default',
                  }}
                >
                  Continue →
                </button>
              </div>
            ) : (
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Confirm: pause normal plan and start rehab?</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
                  Your logged sessions and progress are kept. The plan resumes where it left off when you complete rehab.
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    onClick={() => setConfirmStart(false)}
                    style={{ flex: 1, padding: '12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-muted)', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                  >
                    Back
                  </button>
                  <button
                    onClick={() => { if (selectedInjury) { startRehab(selectedInjury); setShowInjuryModal(false); setSelectedInjury(null); setConfirmStart(false) } }}
                    style={{ flex: 2, padding: '12px', background: '#ef4444', border: 'none', borderRadius: 10, color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                  >
                    Start rehab
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
