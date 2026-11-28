import { MODES } from '../lib/scheduling.js'

const COLORS = {
  [MODES.focus]: 'var(--focus)',
  [MODES.shortBreak]: 'var(--shortBreak)',
  [MODES.longBreak]: 'var(--longBreak)',
}

/**
 * Circular SVG progress ring. `progress` is 0..1 remaining (1 = full ring).
 */
export default function ProgressRing({ mode, progress, children }) {
  const size = 280
  const stroke = 14
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(1, progress))
  const dashOffset = circumference * (1 - clamped)

  return (
    <div className="ring-wrap">
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Time remaining">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--ring-track)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={COLORS[mode] || 'var(--focus)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.4s linear, stroke 0.3s ease' }}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}
