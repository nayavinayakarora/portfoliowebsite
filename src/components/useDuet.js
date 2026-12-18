import { useEffect, useRef, useState } from 'react'
import { answerPhrase } from '../duet'

export function useDuet(engineRef, root, scale, enabled) {
  const [playing, setPlaying] = useState(null)
  const [phrase, setPhrase] = useState([])
  const [reply, setReply] = useState([])
  const [active, setActive] = useState(enabled)
  // Physical keys use a long-lived window listener, so keep live performance data in a ref.
  const state = useRef({ active: enabled, call: [], held: new Set(), timers: [], root, scale })
  useEffect(() => { Object.assign(state.current, { root, scale }) }, [root, scale])

  function cancel() {
    const live = state.current
    clearTimeout(live.pause)
    live.timers.forEach(clearTimeout)
    live.timers = []
    engineRef.current?.noteOff('astra')
    setPlaying(null)
  }

  function stop() {
    cancel()
    state.current.call = []
    state.current.held.clear()
    setPhrase([])
  }

  function play(notes) {
    stop()
    const live = state.current
    setReply(notes)
    for (const { note, at, duration } of notes) {
      live.timers.push(setTimeout(() => {
        engineRef.current?.noteOn(note, 'astra')
        setPlaying(note)
      }, at), setTimeout(() => {
        engineRef.current?.noteOff('astra')
        setPlaying(null)
      }, at + duration))
    }
  }

  function respond() {
    const { call, root, scale } = state.current
    if (call.length) play(answerPhrase(call, root, scale))
  }

  function press(note) {
    const live = state.current
    if (!live.active) return
    cancel()
    live.held.add(note)
    live.call = [...live.call, { note, time: performance.now() }].slice(-8)
    setPhrase(live.call)
    setReply([])
  }

  function release(note) {
    const live = state.current
    if (live.held.delete(note) && !live.held.size) live.pause = setTimeout(respond, 800)
  }

  function toggle() {
    stop()
    setReply([])
    state.current.active = !state.current.active
    setActive(state.current.active)
  }

  useEffect(() => {
    window.addEventListener('blur', stop)
    return () => {
      window.removeEventListener('blur', stop)
      stop()
    }
  }, [])

  return { active, toggle, press, release, stop, phrase, reply, playing, replay: () => play(reply) }
}
