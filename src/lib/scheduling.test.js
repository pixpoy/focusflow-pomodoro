import { describe, it, expect } from 'vitest'
import {
  MODES,
  DEFAULT_SETTINGS,
  nextMode,
  durationForMode,
  modeLabel,
  shouldAutoStart,
} from './scheduling.js'

describe('nextMode', () => {
  const settings = { longBreakInterval: 4 }

  it('goes to a short break after a non-interval focus session', () => {
    expect(nextMode(MODES.focus, 1, settings)).toBe(MODES.shortBreak)
    expect(nextMode(MODES.focus, 2, settings)).toBe(MODES.shortBreak)
    expect(nextMode(MODES.focus, 3, settings)).toBe(MODES.shortBreak)
  })

  it('goes to a long break every Nth focus session', () => {
    expect(nextMode(MODES.focus, 4, settings)).toBe(MODES.longBreak)
    expect(nextMode(MODES.focus, 8, settings)).toBe(MODES.longBreak)
  })

  it('returns to focus after a short break', () => {
    expect(nextMode(MODES.shortBreak, 2, settings)).toBe(MODES.focus)
  })

  it('returns to focus after a long break', () => {
    expect(nextMode(MODES.longBreak, 4, settings)).toBe(MODES.focus)
  })

  it('respects a custom long-break interval', () => {
    const s = { longBreakInterval: 2 }
    expect(nextMode(MODES.focus, 2, s)).toBe(MODES.longBreak)
    expect(nextMode(MODES.focus, 1, s)).toBe(MODES.shortBreak)
  })
})

describe('durationForMode', () => {
  it('converts settings minutes to seconds per mode', () => {
    expect(durationForMode(MODES.focus, DEFAULT_SETTINGS)).toBe(1500)
    expect(durationForMode(MODES.shortBreak, DEFAULT_SETTINGS)).toBe(300)
    expect(durationForMode(MODES.longBreak, DEFAULT_SETTINGS)).toBe(900)
  })
})

describe('modeLabel', () => {
  it('gives friendly labels', () => {
    expect(modeLabel(MODES.focus)).toBe('Focus')
    expect(modeLabel(MODES.shortBreak)).toBe('Short Break')
    expect(modeLabel(MODES.longBreak)).toBe('Long Break')
  })
})

describe('shouldAutoStart', () => {
  it('uses autoStartFocus for focus mode', () => {
    expect(shouldAutoStart(MODES.focus, { autoStartFocus: true })).toBe(true)
    expect(shouldAutoStart(MODES.focus, { autoStartFocus: false })).toBe(false)
  })

  it('uses autoStartBreaks for break modes', () => {
    expect(shouldAutoStart(MODES.shortBreak, { autoStartBreaks: true })).toBe(true)
    expect(shouldAutoStart(MODES.longBreak, { autoStartBreaks: false })).toBe(false)
  })
})
