// Thin localStorage wrapper with JSON (de)serialization and safe fallbacks.

const PREFIX = 'focusflow.'

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw == null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Ignore write failures (private mode / quota).
  }
}

export const KEYS = {
  settings: 'settings',
  tasks: 'tasks',
  sessions: 'sessions',
  activeTaskId: 'activeTaskId',
}
