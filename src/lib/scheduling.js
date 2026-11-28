// Pomodoro session scheduling logic (pure).

export const MODES = {
  focus: 'focus',
  shortBreak: 'shortBreak',
  longBreak: 'longBreak',
}

export const DEFAULT_SETTINGS = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4, // a long break after every N focus sessions
  autoStartBreaks: true,
  autoStartFocus: false,
  soundEnabled: true,
}

/**
 * Given the current mode and how many focus sessions have been completed
 * (including the one that just finished, when current mode is focus), decide
 * the next mode.
 *
 * - After a focus session: long break every `longBreakInterval` focus sessions,
 *   otherwise a short break.
 * - After any break: back to focus.
 *
 * @param {string} currentMode one of MODES
 * @param {number} completedFocusSessions total focus sessions completed so far
 * @param {{longBreakInterval:number}} settings
 * @returns {string} next mode
 */
export function nextMode(currentMode, completedFocusSessions, settings) {
  const interval = Math.max(1, settings?.longBreakInterval ?? 4)
  if (currentMode === MODES.focus) {
    if (completedFocusSessions > 0 && completedFocusSessions % interval === 0) {
      return MODES.longBreak
    }
    return MODES.shortBreak
  }
  // Coming out of any break -> focus.
  return MODES.focus
}

/**
 * Duration in seconds for a given mode using the provided settings.
 * @param {string} mode
 * @param {object} settings
 * @returns {number} seconds
 */
export function durationForMode(mode, settings) {
  switch (mode) {
    case MODES.focus:
      return Math.round((settings?.focusMinutes ?? 25) * 60)
    case MODES.shortBreak:
      return Math.round((settings?.shortBreakMinutes ?? 5) * 60)
    case MODES.longBreak:
      return Math.round((settings?.longBreakMinutes ?? 15) * 60)
    default:
      return Math.round((settings?.focusMinutes ?? 25) * 60)
  }
}

/**
 * Human-readable label for a mode.
 * @param {string} mode
 * @returns {string}
 */
export function modeLabel(mode) {
  switch (mode) {
    case MODES.focus:
      return 'Focus'
    case MODES.shortBreak:
      return 'Short Break'
    case MODES.longBreak:
      return 'Long Break'
    default:
      return 'Focus'
  }
}

/**
 * Whether auto-advancing into `mode` should also auto-start the timer,
 * based on the settings.
 * @param {string} mode
 * @param {object} settings
 * @returns {boolean}
 */
export function shouldAutoStart(mode, settings) {
  if (mode === MODES.focus) return !!settings?.autoStartFocus
  return !!settings?.autoStartBreaks
}
