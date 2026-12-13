import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest'
import { SONGS, parseTrack, noteFrequency, pickSong } from '../config/songs.js'

describe('songs', () => {
  it.each(SONGS)('$title has well-formed bars of equal length', (song) => {
    expect(song.bass).toHaveLength(song.melody.length)
    for (const bar of [...song.melody, ...song.bass]) {
      const tokens = bar.split(' ')
      expect(tokens).toHaveLength(8)
      for (const token of tokens) expect(token).toMatch(/^([A-G][2-6]|=|-)$/)
    }
  })

  it('tunes A4 to 440 Hz and holds notes across "="', () => {
    expect(noteFrequency('A4')).toBe(440)
    expect(parseTrack(['A4 = = - A4 - - -']).map((n) => [n.step, n.length])).toEqual([[0, 3], [4, 1]])
  })

  it('never picks the song heard last', () => {
    for (const song of SONGS) {
      for (const r of [0, 0.5, 0.999]) expect(pickSong(song.id, () => r).id).not.toBe(song.id)
    }
  })
})

describe('menu music', () => {
  let music, sound
  const started = vi.fn()

  beforeAll(async () => {
    const node = () => ({ connect: (next) => next, disconnect() {} })
    const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} })
    vi.stubGlobal('AudioContext', class {
      currentTime = 0
      resume() {}
      createGain() { return { ...node(), gain: param() } }
      createOscillator() { return { ...node(), frequency: param(), start: started, stop() {} } }
    })
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} })
    music = (await import('./useMusic.js')).useMusic()
    sound = (await import('./useSound.js')).useSound()
  })

  afterEach(() => music.leave())

  it('plays only while the menu is active, unmuted and switched on', () => {
    expect(music.nowPlaying.value).toBeNull()
    music.enter()
    const title = music.nowPlaying.value
    expect(title).not.toBeNull()
    expect(started).toHaveBeenCalled()

    sound.muted.value = true
    expect(music.nowPlaying.value).toBeNull()
    sound.muted.value = false
    expect(music.nowPlaying.value).toBe(title)

    music.enabled.value = false
    expect(music.nowPlaying.value).toBeNull()
    music.enabled.value = true

    music.leave()
    expect(music.nowPlaying.value).toBeNull()
  })
})
