import { ref, watch } from 'vue'
import { pickSong, parseTrack } from '../config/songs.js'
import { useSound } from './useSound.js'

const ENABLED_KEY = 'baku-hitung-music'
const LAST_KEY = 'baku-hitung-last-song'
const VOLUME = 0.07
/** How far ahead notes are booked, and how often we top that up */
const AHEAD_S = 0.3
const TICK_MS = 100

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // private mode: the choice just lasts for this visit
  }
}

const enabled = ref(read(ENABLED_KEY) !== '0')
const nowPlaying = ref(null)
const { muted } = useSound()

let context = null
let output = null
let timer = null
let song = null
/** True while the menu is on screen and has had its first tap */
let wanted = false

function tone(frequency, at, length, wave, level) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = wave
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(level, at + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  oscillator.connect(gain).connect(output)
  oscillator.start(at)
  oscillator.stop(at + length)
}

function start() {
  const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (timer || !wanted || muted.value || !enabled.value || !AudioCtx) return
  context ??= new AudioCtx()
  context.resume?.()

  // one song per visit to the menu; toggling sound off and on keeps it
  song ??= pickSong(read(LAST_KEY))
  write(LAST_KEY, song.id)
  nowPlaying.value = song.title

  output = context.createGain()
  output.gain.value = VOLUME
  output.connect(context.destination)

  const stepSeconds = 30 / song.bpm
  const loopSteps = song.melody.length * 8
  const tracks = [
    { notes: parseTrack(song.melody), ...song.lead },
    { notes: parseTrack(song.bass), wave: 'triangle', level: 0.8 },
  ]
  let step = 0
  let at = context.currentTime + 0.1

  const schedule = () => {
    // a tab that was asleep should carry on from now, not replay what it missed
    at = Math.max(at, context.currentTime)
    while (at < context.currentTime + AHEAD_S) {
      for (const track of tracks) {
        for (const note of track.notes) {
          if (note.step !== step) continue
          const length = note.length * stepSeconds
          tone(note.frequency, at, length, track.wave, track.level)
          if (track.shimmer) tone(note.frequency * 2, at, length / 2, track.wave, track.level / 4)
        }
      }
      step = (step + 1) % loopSteps
      at += stepSeconds
    }
  }
  schedule()
  timer = setInterval(schedule, TICK_MS)
}

function stop() {
  clearInterval(timer)
  timer = null
  // cutting the output also silences notes already booked
  output?.disconnect()
  output = null
  nowPlaying.value = null
}

watch([muted, enabled], () => {
  write(ENABLED_KEY, enabled.value ? '1' : '0')
  if (muted.value || !enabled.value) stop()
  else start()
}, { flush: 'sync' })

/** Call from a tap or key press on the menu: browsers block sound before one. */
function enter() {
  wanted = true
  start()
}

function leave() {
  wanted = false
  stop()
  song = null
}

export function useMusic() {
  return { enabled, nowPlaying, enter, leave }
}
