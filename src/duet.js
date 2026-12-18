import { SEQUENCE_SCALES, NOTE_NAMES } from './studioSequences.js'

const clamp = (value, min, max) => Math.max(min, Math.min(max, value))

// Keep the player's rhythm, answer the contour in the chosen scale, then resolve.
export function answerPhrase(call, root, scale) {
  if (!call.length) return []
  const pitches = Array.from({ length: 60 }, (_, i) => i + 24)
    .filter(note => SEQUENCE_SCALES[scale].includes((note - root + 12) % 12))
  const first = call[0].note
  let at = 0
  return call.map(({ note, time }, i) => {
    if (i) at += clamp(time - call[i - 1].time, 135, 650)
    const ending = i > 0 && i === call.length - 1
    const target = first + (first >= 70 ? -5 : 5) - (note - first)
    const candidates = ending ? pitches.filter(pitch => pitch % 12 === root) : pitches
    const nearest = candidates.reduce((best, pitch) =>
      Math.abs(pitch - (ending ? first : target)) < Math.abs(best - (ending ? first : target)) ? pitch : best)
    return { note: nearest, at, duration: ending ? 450 : clamp((call[i + 1]?.time - time || 330) * 0.75, 100, 415) }
  })
}

export function makeChallenge(previous, random = Math.random) {
  const start = Math.floor(random() * 5)
  const notes = [0, 2, 4, 5, 7, 9, 11, 12].slice(start, start + 4)
  if (random() < 0.5) notes.reverse()
  const length = 3 + Math.floor(random() * 3)
  const options = [
    { kind: 'echo', text: 'Play ' + notes.map(n => NOTE_NAMES[n % 12]).join(' → '), notes, goal: notes.length },
    { kind: 'palette', text: `Find ${length} different notes using only black keys.`, goal: length },
    { kind: 'climb', text: `Play ${length} notes in a row, each higher than the last.`, goal: length },
    { kind: 'fall', text: `Play ${length} notes in a row, each lower than the last.`, goal: length },
    { kind: 'bass', text: `Drop below C4 and play ${length} different notes.`, goal: length },
  ].filter(option => option.kind !== previous)
  return { ...options[Math.floor(random() * options.length)], played: [] }
}

export function advanceChallenge(task, note) {
  if (!task || task.played.length >= task.goal) return task
  const { played, kind, notes } = task
  const next = [...played, note]
  const last = played.at(-1)
  if (kind === 'echo') {
    const matches = pitch => note % 12 === pitch % 12
    return { ...task, played: matches(notes[played.length]) ? next : matches(notes[0]) ? [note] : [] }
  }
  if (kind === 'climb' || kind === 'fall') {
    const ok = last === undefined || (kind === 'climb' ? note > last : note < last)
    return { ...task, played: ok ? next : [note] }
  }
  if (kind === 'palette' && ![1, 3, 6, 8, 10].includes(note % 12)) return { ...task, played: [] }
  if (kind === 'bass' && note >= 60) return task
  return played.some(pitch => pitch % 12 === note % 12) ? task : { ...task, played: next }
}
