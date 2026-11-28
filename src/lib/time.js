// Time formatting helpers.

/**
 * Format a number of seconds as mm:ss (or hh:mm:ss when >= 1 hour).
 * Negative values are clamped to zero.
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatMMSS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(s / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const seconds = s % 60
  const pad = (n) => String(n).padStart(2, '0')
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  }
  return `${pad(minutes)}:${pad(seconds)}`
}

/**
 * Format a number of minutes as a short human label, e.g. 90 -> "1h 30m", 25 -> "25m".
 * @param {number} totalMinutes
 * @returns {string}
 */
export function formatMinutesLabel(totalMinutes) {
  const m = Math.max(0, Math.round(totalMinutes))
  const hours = Math.floor(m / 60)
  const minutes = m % 60
  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`
  if (hours > 0) return `${hours}h`
  return `${minutes}m`
}
