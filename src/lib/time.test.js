import { describe, it, expect } from 'vitest'
import { formatMMSS, formatMinutesLabel } from './time.js'

describe('formatMMSS', () => {
  it('formats a round number of minutes', () => {
    expect(formatMMSS(25 * 60)).toBe('25:00')
  })

  it('formats minutes and seconds with zero padding', () => {
    expect(formatMMSS(5 * 60 + 9)).toBe('05:09')
  })

  it('clamps negative values to zero', () => {
    expect(formatMMSS(-30)).toBe('00:00')
  })

  it('floors fractional seconds', () => {
    expect(formatMMSS(59.9)).toBe('00:59')
  })

  it('includes hours when >= 1 hour', () => {
    expect(formatMMSS(3600 + 61)).toBe('01:01:01')
  })
})

describe('formatMinutesLabel', () => {
  it('shows only minutes under an hour', () => {
    expect(formatMinutesLabel(25)).toBe('25m')
  })

  it('shows hours and minutes', () => {
    expect(formatMinutesLabel(90)).toBe('1h 30m')
  })

  it('shows only hours on an exact hour', () => {
    expect(formatMinutesLabel(120)).toBe('2h')
  })
})
