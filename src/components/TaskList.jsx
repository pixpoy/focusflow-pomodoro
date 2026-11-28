import { useState } from 'react'

export default function TaskList({
  tasks,
  activeTaskId,
  onAdd,
  onToggleDone,
  onSetActive,
  onDelete,
}) {
  const [title, setTitle] = useState('')
  const [est, setEst] = useState(1)

  function submit(e) {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onAdd(trimmed, Math.max(1, Number(est) || 1))
    setTitle('')
    setEst(1)
  }

  return (
    <section className="card">
      <h2 className="card-title">
        Tasks
        <span className="muted">{tasks.filter((t) => !t.done).length} active</span>
      </h2>

      <form className="task-form" onSubmit={submit}>
        <input
          className="input"
          placeholder="What are you working on?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          aria-label="Task title"
        />
        <input
          className="input est-input"
          type="number"
          min="1"
          max="20"
          value={est}
          onChange={(e) => setEst(e.target.value)}
          aria-label="Estimated pomodoros"
          title="Estimated pomodoros"
        />
        <button className="btn btn-primary" type="submit" data-mode="focus">
          Add
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="empty">No tasks yet — add one to start focusing.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((t) => (
            <li
              key={t.id}
              className="task"
              data-active={t.id === activeTaskId}
              data-done={t.done}
            >
              <button
                className="task-check"
                data-done={t.done}
                onClick={() => onToggleDone(t.id)}
                aria-label={t.done ? 'Mark as not done' : 'Mark as done'}
                title={t.done ? 'Mark as not done' : 'Mark as done'}
              >
                {t.done ? '✓' : ''}
              </button>

              <button
                className="task-main"
                onClick={() => onSetActive(t.id)}
                title="Set as active task"
              >
                <div className="task-title">{t.title}</div>
                <div className="task-meta">
                  {t.completedPomodoros} / {t.estimatedPomodoros} pomodoros
                  {t.id === activeTaskId && !t.done && (
                    <>
                      {'  '}
                      <span className="pill">active</span>
                    </>
                  )}
                </div>
              </button>

              <button
                className="task-del"
                onClick={() => onDelete(t.id)}
                aria-label="Delete task"
                title="Delete task"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 7h12M9 7V5h6v2m-8 0 1 12h8l1-12"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
