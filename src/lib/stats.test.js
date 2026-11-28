import { describe, it, expect } from 'vitest'
import { dayKey, todayTotals, focusByDay, currentStreak } from './stats.js'

const DAY = 24 * 60 * 60 * 1000
// A fixed local reference time: 2026-01-15 12:00 local.
const NOW = new Date(2026, 0, 15, 12, 0, 0).getTime()

function focus(minutes, endedAt) {
  return { mode: 'focus', minutes, endedAt }
}

describe('dayKey', () => {
  it('produces a stable YYYY-MM-DD key', () => {
    expect(dayKey(new Date(2026, 0, 5, 9, 30).getTime())).toBe('2026-01-05')
  })
})

describe('todayTotals', () => {
  it('sums only focus sessions from today', () => {
    const sessions = [
      focus(25, NOW),
      focus(25, NOW - 60 * 1000),
      { mode: 'shortBreak', minutes: 5, endedAt: NOW }, // ignored
      focus(25, NOW - 2 * DAY), // different day, ignored
    ]
    const t = todayTotals(sessions, NOW)
    expect(t.minutes).toBe(50)
    expect(t.sessions).toBe(2)
  })

  it('returns zeros for no sessions', () => {
    expect(todayTotals([], NOW)).toEqual({ minutes: 0, sessions: 0 })
  })
})

describe('focusByDay', () => {
  it('returns one bucket per day, oldest first, with today last', () => {
    const days = focusByDay([], 7, NOW)
    expect(days).toHaveLength(7)
    expect(days[6].key).toBe('2026-01-15')
    expect(days[0].key).toBe('2026-01-09')
  })

  it('aggregates focus minutes into the right day and ignores breaks', () => {
    const sessions = [
      focus(25, NOW),
      focus(15, NOW),
      focus(30, NOW - DAY),
      { mode: 'longBreak', minutes: 15, endedAt: NOW },
    ]
    const days = focusByDay(sessions, 7, NOW)
    expect(days[6].minutes).toBe(40) // today
    expect(days[5].minutes).toBe(30) // yesterday
    expect(days[4].minutes).toBe(0)
  })
})

describe('currentStreak', () => {
  it('counts consecutive days ending today', () => {
    const sessions = [
      focus(25, NOW),
      focus(25, NOW - DAY),
      focus(25, NOW - 2 * DAY),
    ]
    expect(currentStreak(sessions, NOW)).toBe(3)
  })

  it('breaks the streak on a gap', () => {
    const sessions = [
      focus(25, NOW),
      focus(25, NOW - DAY),
      // gap on day -2
      focus(25, NOW - 3 * DAY),
    ]
    expect(currentStreak(sessions, NOW)).toBe(2)
  })

  it('still counts when today is empty but yesterday is active', () => {
    const sessions = [focus(25, NOW - DAY), focus(25, NOW - 2 * DAY)]
    expect(currentStreak(sessions, NOW)).toBe(2)
  })

  it('is zero when neither today nor yesterday has activity', () => {
    const sessions = [focus(25, NOW - 3 * DAY)]
    expect(currentStreak(sessions, NOW)).toBe(0)
  })

  it('ignores zero-minute and break sessions', () => {
    const sessions = [
      focus(0, NOW),
      { mode: 'shortBreak', minutes: 5, endedAt: NOW },
    ]
    expect(currentStreak(sessions, NOW)).toBe(0)
  })
})
