import ProgressRing from './ProgressRing.jsx'
import { MODES, modeLabel, durationForMode } from '../lib/scheduling.js'
import { formatMMSS } from '../lib/time.js'

const MODE_ORDER = [MODES.focus, MODES.shortBreak, MODES.longBreak]

export default function Timer({
  mode,
  settings,
  remaining,
  running,
  completedFocus,
  activeTaskTitle,
  onSwitchMode,
  onStartPause,
  onReset,
}) {
  const total = durationForMode(mode, settings)
  const progress = total > 0 ? remaining / total : 0

  return (
    <section className="card timer-card">
      <div className="mode-tabs" role="tablist" aria-label="Timer mode">
        {MODE_ORDER.map((m) => (
          <button
            key={m}
            className="mode-tab"
            data-mode={m}
            data-active={mode === m}
            role="tab"
            aria-selected={mode === m}
            onClick={() => onSwitchMode(m)}
          >
            {modeLabel(m)}
          </button>
        ))}
      </div>

      <ProgressRing mode={mode} progress={progress}>
        <div className="time-readout">{formatMMSS(remaining)}</div>
        <div className="session-count">
          {completedFocus} focus {completedFocus === 1 ? 'session' : 'sessions'} today
        </div>
        {activeTaskTitle && (
          <div className="active-task-line" title={activeTaskTitle}>
            ▸ {activeTaskTitle}
          </div>
        )}
      </ProgressRing>

      <div className="timer-controls">
        <button
          className="btn btn-primary"
          data-mode={mode}
          onClick={onStartPause}
        >
          {running ? 'Pause' : 'Start'}
        </button>
        <button className="btn btn-ghost" onClick={onReset}>
          Reset
        </button>
      </div>
    </section>
  )
}
