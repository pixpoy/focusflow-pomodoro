import { useEffect, useMemo, useRef, useState } from 'react'
import Timer from './components/Timer.jsx'
import TaskList from './components/TaskList.jsx'
import Stats from './components/Stats.jsx'
import Settings from './components/Settings.jsx'
import {
  MODES,
  DEFAULT_SETTINGS,
  nextMode,
  durationForMode,
  modeLabel,
  shouldAutoStart,
} from './lib/scheduling.js'
import { todayTotals } from './lib/stats.js'
import { loadJSON, saveJSON, KEYS } from './lib/storage.js'
import {
  playBeep,
  requestNotificationPermission,
  showNotification,
} from './lib/notify.js'

let idCounter = 0
function makeId() {
  idCounter += 1
  return `${Date.now().toString(36)}-${idCounter}`
}

export default function App() {
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJSON(KEYS.settings, {}),
  }))
  const [tasks, setTasks] = useState(() => loadJSON(KEYS.tasks, []))
  const [sessions, setSessions] = useState(() => loadJSON(KEYS.sessions, []))
  const [activeTaskId, setActiveTaskId] = useState(() =>
    loadJSON(KEYS.activeTaskId, null),
  )
  const [showSettings, setShowSettings] = useState(false)

  const [mode, setMode] = useState(MODES.focus)
  const [running, setRunning] = useState(false)
  const [remaining, setRemaining] = useState(() =>
    durationForMode(MODES.focus, DEFAULT_SETTINGS),
  )

  // Total focus sessions completed (drives long-break scheduling).
  const focusCountRef = useRef(0)
  // Absolute timestamp (epoch ms) when the running timer should reach zero.
  const endTimeRef = useRef(null)

  // Persist state to localStorage.
  useEffect(() => saveJSON(KEYS.settings, settings), [settings])
  useEffect(() => saveJSON(KEYS.tasks, tasks), [tasks])
  useEffect(() => saveJSON(KEYS.sessions, sessions), [sessions])
  useEffect(() => saveJSON(KEYS.activeTaskId, activeTaskId), [activeTaskId])

  // When not running, keep `remaining` in sync with the mode's configured length.
  useEffect(() => {
    if (!running) {
      setRemaining(durationForMode(mode, settings))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, settings.focusMinutes, settings.shortBreakMinutes, settings.longBreakMinutes])

  const completedFocusToday = todayTotals(sessions).sessions

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId && !t.done) || null,
    [tasks, activeTaskId],
  )

  // Countdown driven by wall-clock timestamps so it stays accurate when the
  // tab is backgrounded (setInterval alone drifts / throttles).
  useEffect(() => {
    if (!running) return
    if (endTimeRef.current == null) {
      endTimeRef.current = Date.now() + remaining * 1000
    }

    let raf
    const tick = () => {
      const secsLeft = Math.round((endTimeRef.current - Date.now()) / 1000)
      if (secsLeft <= 0) {
        setRemaining(0)
        handleComplete()
        return
      }
      setRemaining(secsLeft)
    }
    tick()
    const interval = setInterval(tick, 250)
    // Recompute immediately when the tab regains focus.
    const onVisible = () => tick()
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      clearInterval(interval)
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisible)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  // Keep the document title as a live readout.
  useEffect(() => {
    const mm = String(Math.floor(remaining / 60)).padStart(2, '0')
    const ss = String(remaining % 60).padStart(2, '0')
    document.title = `${mm}:${ss} · ${modeLabel(mode)} — FocusFlow`
  }, [remaining, mode])

  function handleComplete() {
    endTimeRef.current = null
    setRunning(false)

    const finishedMode = mode
    const minutes = Math.round(durationForMode(finishedMode, settings) / 60)

    // Record the session.
    setSessions((prev) => [
      ...prev,
      { mode: finishedMode, minutes, endedAt: Date.now() },
    ])

    // Count completed focus + credit the active task.
    if (finishedMode === MODES.focus) {
      focusCountRef.current += 1
      if (activeTaskId) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === activeTaskId
              ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
              : t,
          ),
        )
      }
    }

    // Notify.
    if (settings.soundEnabled) playBeep()
    const next = nextMode(finishedMode, focusCountRef.current, settings)
    showNotification(
      finishedMode === MODES.focus ? 'Focus session complete' : 'Break over',
      finishedMode === MODES.focus
        ? `Time for a ${modeLabel(next).toLowerCase()}.`
        : 'Back to focus — you’ve got this.',
    )

    // Advance to the next mode.
    setMode(next)
    const nextDuration = durationForMode(next, settings)
    setRemaining(nextDuration)

    if (shouldAutoStart(next, settings)) {
      endTimeRef.current = Date.now() + nextDuration * 1000
      setRunning(true)
    }
  }

  function handleStartPause() {
    if (running) {
      // Pause: freeze the current remaining value.
      const secsLeft = Math.max(
        0,
        Math.round((endTimeRef.current - Date.now()) / 1000),
      )
      setRemaining(secsLeft)
      endTimeRef.current = null
      setRunning(false)
    } else {
      if (remaining <= 0) setRemaining(durationForMode(mode, settings))
      endTimeRef.current = Date.now() + Math.max(1, remaining) * 1000
      setRunning(true)
      // Nudge notification permission on first interaction.
      requestNotificationPermission()
    }
  }

  function handleReset() {
    endTimeRef.current = null
    setRunning(false)
    setRemaining(durationForMode(mode, settings))
  }

  function handleSwitchMode(nextMode) {
    endTimeRef.current = null
    setRunning(false)
    setMode(nextMode)
    setRemaining(durationForMode(nextMode, settings))
  }

  // Task handlers.
  function addTask(title, estimatedPomodoros) {
    const task = {
      id: makeId(),
      title,
      estimatedPomodoros,
      completedPomodoros: 0,
      done: false,
    }
    setTasks((prev) => [...prev, task])
    setActiveTaskId((cur) => cur ?? task.id)
  }

  function toggleDone(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    )
    if (id === activeTaskId) setActiveTaskId(null)
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    if (id === activeTaskId) setActiveTaskId(null)
  }

  function setActive(id) {
    setActiveTaskId((cur) => (cur === id ? null : id))
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="13" r="8" stroke="currentColor" strokeWidth="2" />
              <path
                d="M12 9v4l2.5 2.5M9 2h6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <h1>FocusFlow</h1>
            <p>Pomodoro timer &amp; task tracker</p>
          </div>
        </div>
        <button
          className="icon-btn"
          onClick={() => setShowSettings((s) => !s)}
          aria-label="Toggle settings"
          title="Settings"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.2.61.79 1.03 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
        </button>
      </header>

      <div className="layout">
        <div>
          <Timer
            mode={mode}
            settings={settings}
            remaining={remaining}
            running={running}
            completedFocus={completedFocusToday}
            activeTaskTitle={activeTask ? activeTask.title : ''}
            onSwitchMode={handleSwitchMode}
            onStartPause={handleStartPause}
            onReset={handleReset}
          />
          {showSettings && (
            <Settings settings={settings} onChange={setSettings} />
          )}
        </div>

        <div>
          <TaskList
            tasks={tasks}
            activeTaskId={activeTaskId}
            onAdd={addTask}
            onToggleDone={toggleDone}
            onSetActive={setActive}
            onDelete={deleteTask}
          />
          <Stats sessions={sessions} />
        </div>
      </div>

      <footer className="footer">
        Built with React &amp; Vite ·{' '}
        <a
          href="https://github.com/Ayinde225/focusflow-pomodoro"
          target="_blank"
          rel="noreferrer"
        >
          Source on GitHub
        </a>
      </footer>
    </div>
  )
}
