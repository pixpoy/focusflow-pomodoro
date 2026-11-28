// Session statistics aggregation (pure).
//
// A "session" record has the shape:
//   { mode: 'focus', minutes: 25, endedAt: <epoch ms> }
// Only focus sessions count towards focus stats.

/**
 * Return a local YYYY-MM-DD key for a timestamp.
 * @param {number|Date} ts epoch ms or Date
 * @returns {string}
 */
export function dayKey(ts) {
  const d = ts instanceof Date ? ts : new Date(ts)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/**
 * Total focus minutes and session count for the day containing `now`.
 * @param {Array} sessions
 * @param {number} now epoch ms (defaults to Date.now)
 * @returns {{minutes:number, sessions:number}}
 */
export function todayTotals(sessions, now = Date.now()) {
  const key = dayKey(now)
  let minutes = 0
  let count = 0
  for (const s of sessions || []) {
    if (s.mode !== 'focus') continue
    if (dayKey(s.endedAt) === key) {
      minutes += s.minutes || 0
      count += 1
    }
  }
  return { minutes, sessions: count }
}

/**
 * Aggregate focus minutes per day for the last `days` days (inclusive of today),
 * oldest first. Each entry: { key, label, minutes }.
 * @param {Array} sessions
 * @param {number} days
 * @param {number} now epoch ms
 * @returns {Array<{key:string,label:string,minutes:number}>}
 */
export function focusByDay(sessions, days = 7, now = Date.now()) {
  const buckets = new Map()
  const order = []
  const base = new Date(now)
  base.setHours(0, 0, 0, 0)
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(base)
    d.setDate(base.getDate() - i)
    const key = dayKey(d)
    const label = d.toLocaleDateString(undefined, { weekday: 'short' })
    buckets.set(key, { key, label, minutes: 0 })
    order.push(key)
  }
  for (const s of sessions || []) {
    if (s.mode !== 'focus') continue
    const key = dayKey(s.endedAt)
    if (buckets.has(key)) {
      buckets.get(key).minutes += s.minutes || 0
    }
  }
  return order.map((k) => buckets.get(k))
}

/**
 * Current streak: consecutive days (ending today or yesterday) that have at
 * least one focus session. If neither today nor yesterday has activity, the
 * streak is 0.
 * @param {Array} sessions
 * @param {number} now epoch ms
 * @returns {number}
 */
export function currentStreak(sessions, now = Date.now()) {
  const activeDays = new Set()
  for (const s of sessions || []) {
    if (s.mode !== 'focus') continue
    if ((s.minutes || 0) <= 0) continue
    activeDays.add(dayKey(s.endedAt))
  }
  if (activeDays.size === 0) return 0

  const base = new Date(now)
  base.setHours(0, 0, 0, 0)

  // Allow the streak to be "current" if today has no activity yet but
  // yesterday does — start counting from whichever is active.
  let cursor = new Date(base)
  if (!activeDays.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
    if (!activeDays.has(dayKey(cursor))) return 0
  }

  let streak = 0
  while (activeDays.has(dayKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}
