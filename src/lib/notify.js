// Soft notifications: a Web Audio beep plus an optional system notification.
// Everything degrades gracefully when APIs are unavailable or denied.

let audioCtx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) audioCtx = new Ctx()
  return audioCtx
}

/**
 * Play a short, soft two-tone chime using the Web Audio API.
 */
export function playBeep() {
  try {
    const ctx = getCtx()
    if (!ctx) return
    if (ctx.state === 'suspended') ctx.resume()
    const now = ctx.currentTime
    const tones = [
      { freq: 660, start: 0, dur: 0.18 },
      { freq: 880, start: 0.16, dur: 0.28 },
    ]
    for (const t of tones) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = t.freq
      gain.gain.setValueAtTime(0.0001, now + t.start)
      gain.gain.exponentialRampToValueAtTime(0.25, now + t.start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + t.start + t.dur)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now + t.start)
      osc.stop(now + t.start + t.dur + 0.02)
    }
  } catch {
    // No audio available — ignore.
  }
}

/**
 * Ask for Notifications permission (best-effort). Safe to call anytime.
 * @returns {Promise<string>} the resulting permission
 */
export async function requestNotificationPermission() {
  try {
    if (typeof Notification === 'undefined') return 'unsupported'
    if (Notification.permission === 'granted') return 'granted'
    if (Notification.permission === 'denied') return 'denied'
    return await Notification.requestPermission()
  } catch {
    return 'unsupported'
  }
}

/**
 * Show a system notification if permission has been granted.
 * @param {string} title
 * @param {string} body
 */
export function showNotification(title, body) {
  try {
    if (typeof Notification === 'undefined') return
    if (Notification.permission !== 'granted') return
    new Notification(title, { body, silent: true })
  } catch {
    // Ignore.
  }
}
