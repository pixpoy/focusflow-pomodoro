const NUMBER_FIELDS = [
  { key: 'focusMinutes', label: 'Focus length', hint: 'minutes', min: 1, max: 90 },
  { key: 'shortBreakMinutes', label: 'Short break', hint: 'minutes', min: 1, max: 30 },
  { key: 'longBreakMinutes', label: 'Long break', hint: 'minutes', min: 1, max: 60 },
  {
    key: 'longBreakInterval',
    label: 'Long break interval',
    hint: 'focus sessions',
    min: 1,
    max: 12,
  },
]

const TOGGLE_FIELDS = [
  { key: 'autoStartBreaks', label: 'Auto-start breaks' },
  { key: 'autoStartFocus', label: 'Auto-start focus' },
  { key: 'soundEnabled', label: 'Sound alert' },
]

export default function Settings({ settings, onChange }) {
  function setNum(key, value, min, max) {
    let n = Number(value)
    if (Number.isNaN(n)) return
    n = Math.max(min, Math.min(max, Math.round(n)))
    onChange({ ...settings, [key]: n })
  }

  function toggle(key) {
    onChange({ ...settings, [key]: !settings[key] })
  }

  return (
    <section className="card">
      <h2 className="card-title">Settings</h2>

      {NUMBER_FIELDS.map((f) => (
        <div className="setting-row" key={f.key}>
          <div className="setting-label">
            {f.label}
            <small>{f.hint}</small>
          </div>
          <input
            className="num-input"
            type="number"
            min={f.min}
            max={f.max}
            value={settings[f.key]}
            onChange={(e) => setNum(f.key, e.target.value, f.min, f.max)}
            aria-label={f.label}
          />
        </div>
      ))}

      {TOGGLE_FIELDS.map((f) => (
        <div className="setting-row" key={f.key}>
          <div className="setting-label">{f.label}</div>
          <button
            className="switch"
            data-on={!!settings[f.key]}
            onClick={() => toggle(f.key)}
            role="switch"
            aria-checked={!!settings[f.key]}
            aria-label={f.label}
          />
        </div>
      ))}
    </section>
  )
}
