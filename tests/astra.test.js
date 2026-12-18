import test from 'node:test'
import assert from 'node:assert/strict'
import { filterArchive, findWork } from '../src/discovery.js'
import { advanceChallenge, answerPhrase, makeChallenge } from '../src/duet.js'
import { SEQUENCE_SCALES } from '../src/studioSequences.js'
import { SiteAudioEngine } from '../src/audioEngine.js'

test('the guide ranks the existing catalogue, not filler words', () => {
  const synth = { title: 'Synth Fest', role: 'Modular and self-built instruments' }
  const game = { title: 'Innerspace Gameplay', role: 'Game audio' }
  const session = { title: 'EOTD 1800', category: 'EOTD 2026' }
  const entries = [game, synth, session, { title: 'EOTD 400', category: 'EOTD 2023' }]
  assert.deepEqual(findWork(entries, "Show me Vinayak's most experimental work"), [synth])
  assert.deepEqual(findWork(entries, 'game audio'), [game])
  assert.equal(findWork(entries, 'EOTD 1800')[0], session)
  assert.deepEqual(findWork(entries, 'unknown'), [])
  assert.deepEqual(findWork(entries, ''), [])
})

test('years work without tags and listening filters combine on a single session', () => {
  const list = [{ year: 2022, videoId: 'x' }, { year: 2026, videoId: 'y' }, { year: 2026, videoId: 'z' }]
  const tags = { x: { mood: 'Calm' }, y: { mood: 'Calm', instrument: 'Guitar' } }
  assert.deepEqual(filterArchive(list, {}, { year: 2026 }), list.slice(1))
  assert.deepEqual(filterArchive(list, tags, { year: 2026, mood: 'Calm', instrument: 'Guitar' }), [list[1]])
  assert.deepEqual(filterArchive(list, tags, { year: 2022, instrument: 'Guitar' }), [])
})

test('the reply follows timing, stays in scale and fits editable notes across keyboard octaves', () => {
  const call = [36, 42, 50, 84].map((note, i) => ({ note, time: [11, 181, 511, 531][i] }))
  for (const [scale, degrees] of Object.entries(SEQUENCE_SCALES)) {
    for (let root = 0; root < 12; root++) {
      const reply = answerPhrase(call, root, scale)
      assert.deepEqual(reply.map(event => event.at), [0, 170, 500, 635])
      assert.equal(reply.at(-1).note % 12, root)
      for (const [index, event] of reply.entries()) {
        assert.ok(event.note >= 24 && event.note <= 83)
        assert.ok(degrees.includes((event.note - root) % 12))
        if (index) assert.ok(reply[index - 1].at + reply[index - 1].duration < event.at)
      }
    }
  }
  assert.deepEqual(answerPhrase([], 0, 'Minor'), [])
})

test('all challenges can be completed, stay solved and rotate', () => {
  const solutions = { palette: [61, 63, 66, 68, 70], climb: [60, 61, 62, 63, 64],
    fall: [72, 71, 70, 69, 68], bass: [48, 50, 51, 53, 55] }
  const kinds = new Set()
  for (const seed of [0, 0.25, 0.45, 0.65, 0.99]) {
    const task = makeChallenge(null, () => seed)
    kinds.add(task.kind)
    const played = task.notes?.map(n => n + 60) || solutions[task.kind]
    const solved = played.reduce(advanceChallenge, task)
    assert.equal(solved.played.length, task.goal)
    assert.equal(advanceChallenge(solved, 60), solved)
    assert.notEqual(makeChallenge(task.kind, () => seed).kind, task.kind)
  }
  assert.equal(kinds.size, 5)
})

test('the soundtrack morphs without restarting, quiets down for listening and obeys mute', async () => {
  const engine = new SiteAudioEngine()
  const param = () => ({
    setTargetAtTime(value) { this.value = value }, cancelScheduledValues() {},
    setValueAtTime(value) { this.value = value },
  })
  engine.enabled = engine.experienceMode = true
  engine.ambient = { paused: false, currentTime: 42, pause() { this.paused = true } }
  engine.wind = { ...engine.ambient }
  engine.ambientContext = { currentTime: 4 }
  engine.ambientLimiterOutput = { gain: param() }
  engine.ambientFilter = { frequency: param() }
  engine.ambientWetGain = { gain: param() }
  engine.ambientLfo = { frequency: param() }
  engine.setSection('featured')
  const high = engine.ambientLimiterOutput.gain.value
  engine.setSection('listening-room')
  assert.ok(engine.ambientLimiterOutput.gain.value < high)
  assert.equal(engine.ambient.currentTime, 42)
  await engine.setEnabled(false)
  engine.setSection('services')
  assert.equal(engine.ambientLimiterOutput.gain.value, 0)
  assert.ok(engine.wind.paused && engine.ambient.paused)
})
