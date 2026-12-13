import { ref, watch } from 'vue'

const STORAGE_KEY = 'baku-hitung-muted'

/** Short synthesized effects, so there are no audio files to ship: [Hz, start s, length s] */
const SOUNDS = {
  tap: [[520, 0, 0.07]],
  pick: [[660, 0, 0.07], [880, 0.06, 0.09]],
  start: [[523, 0, 0.11], [659, 0.1, 0.11], [784, 0.2, 0.11], [1047, 0.3, 0.28]],
}

function loadMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

const muted = ref(loadMuted())
let context = null

watch(muted, (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
  } catch {
    // private mode: the choice just lasts for this visit
  }
})

/** Call from a tap or click: browsers only start audio after a user gesture. */
function play(name) {
  const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (muted.value || !AudioCtx) return
  context ??= new AudioCtx()
  context.resume?.()
  for (const [frequency, start, length] of SOUNDS[name] ?? []) {
    const at = context.currentTime + start
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0.18, at)
    gain.gain.exponentialRampToValueAtTime(0.001, at + length)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(at)
    oscillator.stop(at + length)
  }
}

export function useSound() {
  return { muted, play }
}
