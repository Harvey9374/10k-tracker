import { useState } from 'react'
import type { CheckIn } from '../types'

interface Props {
  onSubmit: (checkin: CheckIn) => { isFlare: boolean; reason: string; stageDrop: boolean }
  existingCheckin: CheckIn | null
  date: string
}

function PainSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const color = value <= 2 ? '#16a34a' : value <= 4 ? '#ca8a04' : value <= 6 ? '#ea580c' : '#dc2626'
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{label}</span>
        <span style={{ fontSize: 16, fontWeight: 800, color }}>{value}/10</span>
      </div>
      <input
        type="range"
        min={0}
        max={10}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: color, height: 6 }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
        <span>None</span>
        <span>Moderate</span>
        <span>Severe</span>
      </div>
    </div>
  )
}

export default function RehabCheckin({ onSubmit, existingCheckin, date }: Props) {
  const [morningPain, setMorningPain] = useState(existingCheckin?.morningPain ?? 0)
  const [stiffnessMins, setStiffnessMins] = useState(existingCheckin?.stiffnessMins ?? 0)
  const [sessionPain, setSessionPain] = useState(existingCheckin?.sessionPain ?? 0)
  const [result, setResult] = useState<{ isFlare: boolean; reason: string; stageDrop: boolean } | null>(null)
  const [submitted, setSubmitted] = useState(!!existingCheckin)

  const handleSubmit = () => {
    const checkin: CheckIn = { date, morningPain, stiffnessMins, sessionPain }
    const r = onSubmit(checkin)
    setResult(r)
    setSubmitted(true)
  }

  return (
    <div>
      <PainSlider label="Morning pain (before getting up)" value={morningPain} onChange={setMorningPain} />

      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Morning stiffness</span>
          <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent)' }}>{stiffnessMins} min</span>
        </div>
        <input
          type="range"
          min={0}
          max={60}
          step={5}
          value={stiffnessMins}
          onChange={e => setStiffnessMins(Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--accent)', height: 6 }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>
          <span>None</span>
          <span>30 min</span>
          <span>60+ min</span>
        </div>
      </div>

      <PainSlider label="Pain during yesterday's session (0 if no session)" value={sessionPain} onChange={setSessionPain} />

      {!submitted ? (
        <button
          onClick={handleSubmit}
          style={{
            width: '100%', padding: '12px', background: 'var(--accent)', border: 'none',
            borderRadius: 12, color: 'white', fontWeight: 700, fontSize: 15, cursor: 'pointer',
          }}
        >
          Save check-in
        </button>
      ) : (
        <div>
          {result?.isFlare ? (
            <div style={{
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.4)',
              borderRadius: 12, padding: '12px 14px',
            }}>
              <div style={{ fontWeight: 700, color: '#dc2626', fontSize: 14, marginBottom: 4 }}>⚠️ Flare detected</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>{result.reason}</div>
              {result.stageDrop ? (
                <div style={{ fontWeight: 700, color: '#dc2626', fontSize: 13 }}>
                  You have dropped back to the previous stage. Rest for 2–3 days, then restart with lighter loads.
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Reduce today's running volume by 50% (or switch to cross-training). Monitor pain tomorrow.
                </div>
              )}
            </div>
          ) : (
            <div style={{
              background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)',
              borderRadius: 12, padding: '12px 14px',
            }}>
              <div style={{ fontWeight: 700, color: '#16a34a', fontSize: 14 }}>✓ Check-in saved</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                Morning pain: {morningPain}/10 · Stiffness: {stiffnessMins} min
              </div>
            </div>
          )}
          <button
            onClick={() => setSubmitted(false)}
            style={{
              marginTop: 10, width: '100%', padding: '10px', background: 'none',
              border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-muted)',
              fontSize: 13, cursor: 'pointer',
            }}
          >
            Edit check-in
          </button>
        </div>
      )}
    </div>
  )
}
