import { focusByDay, todayTotals, currentStreak } from '../lib/stats.js'
import { formatMinutesLabel } from '../lib/time.js'

function FocusChart({ data }) {
  const width = 320
  const height = 150
  const padTop = 16
  const padBottom = 24
  const chartH = height - padTop - padBottom
  const max = Math.max(30, ...data.map((d) => d.minutes))
  const n = data.length
  const slot = width / n
  const barW = slot * 0.52

  return (
    <svg
      className="chart"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Focus minutes over the last 7 days"
    >
      {data.map((d, i) => {
        const h = max > 0 ? (d.minutes / max) * chartH : 0
        const x = i * slot + (slot - barW) / 2
        const y = padTop + (chartH - h)
        const isLast = i === n - 1
        return (
          <g key={d.key}>
            {d.minutes > 0 && (
              <text
                className="chart-value"
                x={x + barW / 2}
                y={y - 4}
                textAnchor="middle"
              >
                {d.minutes}
              </text>
            )}
            <rect
              className="bar"
              x={x}
              y={y}
              width={barW}
              height={Math.max(h, d.minutes > 0 ? 3 : 0)}
              rx="5"
              fill={isLast ? 'var(--focus)' : 'var(--ring-track)'}
            />
            <text
              className="chart-label"
              x={x + barW / 2}
              y={height - 8}
              textAnchor="middle"
            >
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function Stats({ sessions }) {
  const today = todayTotals(sessions)
  const streak = currentStreak(sessions)
  const week = focusByDay(sessions, 7)

  return (
    <section className="card">
      <h2 className="card-title">
        Statistics
        <span className="muted">Last 7 days</span>
      </h2>

      <div className="stat-grid">
        <div className="stat">
          <div className="stat-value">{formatMinutesLabel(today.minutes)}</div>
          <div className="stat-label">Focused today</div>
        </div>
        <div className="stat">
          <div className="stat-value">{today.sessions}</div>
          <div className="stat-label">Sessions today</div>
        </div>
        <div className="stat">
          <div className="stat-value">
            {streak}
            <span style={{ fontSize: '0.9rem' }}> 🔥</span>
          </div>
          <div className="stat-label">Day streak</div>
        </div>
      </div>

      <FocusChart data={week} />
    </section>
  )
}
