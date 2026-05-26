import { useState, useEffect, useRef } from 'react'
import './Timer.css'

type Mode = 'focus' | 'short' | 'long'

const DURATIONS: Record<Mode, number> = {
  focus: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
}

const MODE_LABELS: Record<Mode, string> = {
  focus: 'Focus',
  short: 'Short break',
  long: 'Long break',
}

const STORAGE_KEY = 'heat.timer.sessions'

export default function Timer() {
  const [mode, setMode] = useState<Mode>('focus')
  const [remaining, setRemaining] = useState(DURATIONS.focus)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState<number>(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return 0
    const parsed = JSON.parse(raw)
    // reset count if it's a new day
    const today = new Date().toDateString()
    return parsed.date === today ? parsed.count : 0
  })

  const intervalRef = useRef<number | null>(null)

  // tick
  useEffect(() => {
    if (!running) return
    intervalRef.current = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false)
          if (mode === 'focus') {
            setSessions((s) => {
              const next = s + 1
              localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({ date: new Date().toDateString(), count: next })
              )
              return next
            })
          }
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running, mode])

  // reset remaining when mode changes
  useEffect(() => {
    setRemaining(DURATIONS[mode])
    setRunning(false)
  }, [mode])

  const total = DURATIONS[mode]
  const progress = ((total - remaining) / total) * 100
  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60

  // SVG ring
  const SIZE = 320
  const STROKE = 18
  const RADIUS = (SIZE - STROKE) / 2
  const CIRC = 2 * Math.PI * RADIUS
  const dashOffset = CIRC * (1 - progress / 100)

  const startEndTime = () => {
    const now = new Date()
    const end = new Date(now.getTime() + remaining * 1000)
    const fmt = (d: Date) =>
      d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    return `${fmt(now)} → ${fmt(end)}`
  }

  return (
    <div className="timer">
      <header className="timer__header">
        <p className="timer__date">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })}
        </p>
        <h1 className="timer__title">
          Time to <em>lock in</em>
        </h1>
      </header>

      <div className="timer__modes">
        {(Object.keys(DURATIONS) as Mode[]).map((m) => (
          <button
            key={m}
            className={`mode-pill ${mode === m ? 'is-active' : ''}`}
            onClick={() => setMode(m)}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      <div className="timer__stage">
        <p className="timer__window">{startEndTime()}</p>

        <div className="timer__ring-wrap">
          <svg
            className="timer__ring"
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
          >
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="rgba(196, 181, 253, 0.25)"
              strokeWidth={STROKE}
            />
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="url(#ringGrad)"
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
            <defs>
              <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--heat-purple)" />
                <stop offset="100%" stopColor="var(--heat-purple-deep)" />
              </linearGradient>
            </defs>
          </svg>

          <div className="timer__center glass-strong">
            <div className="timer__display">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <div className="timer__mode-label">{MODE_LABELS[mode]}</div>
          </div>
        </div>

        <div className="timer__controls">
          <button
            className="timer__btn timer__btn--ghost"
            onClick={() => setRemaining((r) => r + 60)}
          >
            + 1 min
          </button>

          <button
            className="timer__btn timer__btn--primary"
            onClick={() => setRunning((r) => !r)}
          >
            {running ? '❚❚' : '▶'}
          </button>

          <button
            className="timer__btn timer__btn--ghost"
            onClick={() => {
              setRunning(false)
              setRemaining(DURATIONS[mode])
            }}
          >
            Reset
          </button>
        </div>

        <div className="timer__sessions">
          <span className="timer__sessions-num">{sessions}</span>
          <span className="timer__sessions-label">
            focus session{sessions === 1 ? '' : 's'} today
          </span>
        </div>
      </div>
    </div>
  )
}