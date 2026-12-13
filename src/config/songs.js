/**
 * Original menu loops, eight bars each. A bar is eight eighth-notes:
 * a note name starts a note, "=" holds it and "-" rests.
 */
export const SONGS = [
  {
    id: 'tarik',
    title: 'Tarik!',
    bpm: 128,
    lead: { wave: 'square', level: 0.35 },
    melody: [
      'G4 C5 - G4 E5 = C5 -',
      'G4 C5 - G4 E5 D5 C5 -',
      'A4 D5 - A4 F5 = D5 -',
      'B4 D5 G5 = F5 E5 D5 -',
      'G4 C5 - G4 E5 = G5 -',
      'A5 = G5 E5 C5 = E5 -',
      'F5 E5 D5 C5 B4 D5 G5 -',
      'C5 - G4 - C5 = = -',
    ],
    bass: [
      'C3 - G2 - C3 - G2 -',
      'C3 - G2 - C3 - G2 -',
      'F2 - C3 - F2 - C3 -',
      'G2 - D3 - G2 - D3 -',
      'C3 - G2 - C3 - G2 -',
      'A2 - E3 - A2 - E3 -',
      'F2 - C3 - G2 - D3 -',
      'C3 - G2 - C3 = = -',
    ],
  },
  {
    id: 'pasar',
    title: 'Pasar Ceria',
    bpm: 104,
    lead: { wave: 'sine', level: 0.9, shimmer: true },
    melody: [
      'E5 G5 A5 G5 E5 D5 E5 -',
      'G5 A5 C6 A5 G5 = E5 -',
      'D5 E5 G5 E5 D5 C5 D5 -',
      'E5 D5 C5 A4 C5 = = -',
      'E5 G5 A5 G5 C6 A5 G5 -',
      'A5 C6 D6 C6 A5 = G5 -',
      'E5 G5 E5 D5 C5 D5 E5 G5',
      'D5 = C5 A4 C5 = = -',
    ],
    bass: [
      'C3 = = = G2 = = =',
      'A2 = = = E3 = = =',
      'G2 = = = D3 = = =',
      'A2 = = = C3 = = =',
      'C3 = = = G2 = = =',
      'A2 = = = E3 = = =',
      'C3 = = = G2 = = =',
      'G2 = = = C3 = = =',
    ],
  },
  {
    id: 'juara',
    title: 'Juara Kecil',
    bpm: 84,
    lead: { wave: 'triangle', level: 0.8 },
    melody: [
      'E4 G4 C5 G4 E5 = = =',
      'D4 G4 B4 G4 D5 = = =',
      'C4 E4 A4 E4 C5 = = =',
      'C4 F4 A4 F4 C5 = A4 =',
      'E4 G4 C5 G4 G5 = E5 =',
      'D4 G4 B4 D5 F5 = D5 =',
      'C4 F4 A4 C5 B4 = D5 =',
      'C5 = G4 = C5 = = -',
    ],
    bass: [
      'C3 = = = = = = =',
      'G2 = = = = = = =',
      'A2 = = = = = = =',
      'F2 = = = = = = =',
      'C3 = = = = = = =',
      'G2 = = = = = = =',
      'F2 = = = G2 = = =',
      'C3 = = = = = = -',
    ],
  },
]

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** @param {string} note such as "A4" */
export function noteFrequency(note) {
  const midi = (Number(note[1]) + 1) * 12 + SEMITONES[note[0]]
  return 440 * 2 ** ((midi - 69) / 12)
}

/**
 * Turns bars into notes placed on the eighth-note grid.
 * @param {string[]} bars
 * @returns {{ step: number, length: number, frequency: number }[]}
 */
export function parseTrack(bars) {
  const notes = []
  let current = null
  bars.join(' ').split(' ').forEach((token, step) => {
    if (token === '=') {
      if (current) current.length++
      return
    }
    current = token === '-' ? null : { step, length: 1, frequency: noteFrequency(token) }
    if (current) notes.push(current)
  })
  return notes
}

/**
 * Random song, never the one heard last time.
 * @param {string | null} lastId
 * @param {() => number} [rng]
 */
export function pickSong(lastId, rng = Math.random) {
  const choices = SONGS.filter((song) => song.id !== lastId)
  return choices[Math.floor(rng() * choices.length)]
}
