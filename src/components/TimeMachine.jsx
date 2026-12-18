import { useState } from 'react'
import { filterArchive } from '../discovery'

const storageKey = 'eotd-listening-tags'
const starterTags = {
  gEQcofBlL4c: { instrument: 'DAW' },
  iDqfHxVzLc0: { mood: 'Calm', instrument: 'Plucked strings' },
  m1vHmpnnyjc: { mood: 'Reflective', instrument: 'Voice' },
  '0FoNn_UwjW4': { instrument: 'Guitar' },
  BHOZTAa3yzc: { instrument: 'Guitar' },
  '2nuQVzx9hhk': { instrument: 'DAW' },
  VsV_L125HqM: { mood: 'Playful', instrument: 'Plucked strings' },
}
const choices = {
  mood: ['Calm', 'Playful', 'Reflective', 'Energetic', 'Bittersweet'],
  instrument: ['Piano', 'Guitar', 'Plucked strings', 'Voice', 'Synth', 'Percussion', 'DAW', 'Other'],
}

function readTags() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || {} } catch { return {} }
}

export default function TimeMachine({ sessions, selected, onSelect }) {
  const [filters, setFilters] = useState({})
  const [personal, setPersonal] = useState(readTags)
  const tags = { ...starterTags, ...personal }
  const [saved, setSaved] = useState(true)
  const sorted = [...sessions].sort((a, b) => parseInt(a.title.slice(5)) - parseInt(b.title.slice(5)))
  const matches = filterArchive(sorted, tags, filters)
  const index = matches.indexOf(selected)
  const years = [...new Set(sorted.map(session => session.year))]
  const filter = next => {
    setFilters(next)
    const list = filterArchive(sorted, tags, next)
    if (list.length && !list.includes(selected)) onSelect(list[0])
  }
  const tag = (field, value) => {
    const id = selected.videoId
    const next = { ...personal, [id]: { ...tags[id], [field]: value } }
    setPersonal(next)
    if (filters[field] && filters[field] !== value) setFilters({ ...filters, [field]: '' })
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setSaved(true) } catch { setSaved(false) }
  }

  return (
    <div className="eotd-archive" id="archive" tabIndex={-1}>
      <h3>EOTD time machine</h3>
      <div className="tape-years" aria-label="Upload year" role="group">
        {[0, ...years].map(year => <button key={year} aria-pressed={(filters.year || 0) === year}
          onClick={() => filter({ year })}>{year || 'All years'}</button>)}
      </div>
      <div className="tape-controls">
        {Object.entries(choices).map(([key, values]) => (
          <select key={key} aria-label={'Filter by ' + key} value={filters[key] || ''}
            onChange={event => filter({ ...filters, [key]: event.target.value })}>
            <option value="">All {key}s</option>
            {values.filter(value => filterArchive(sorted, tags, { ...filters, [key]: value }).length > 0)
              .map(value => <option key={value}>{value}</option>)}
          </select>
        ))}
        <button disabled={matches.length < 2} onClick={() => {
          const others = matches.filter(item => item !== selected)
          onSelect(others[Math.floor(Math.random() * others.length)])
        }}>Surprise me</button>
      </div>
      {!matches.length ? <div className="tape-controls" role="status">
        No matches. Tag a session as you listen. <button onClick={() => filter({})}>Clear filters</button>
      </div> : <>
        <div className="eotd-player">
          <div className="tape-transport">
            <button aria-label="Earlier session" disabled={index <= 0} onClick={() => onSelect(matches[index - 1])}>←</button>
            <strong aria-live="polite">{selected.title} · {selected.year}</strong>
            <button aria-label="Later session" disabled={index >= matches.length - 1} onClick={() => onSelect(matches[index + 1])}>→</button>
          </div>
          <iframe title={selected.title} src={selected.embed} width="100%" height="360" loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          <div className="eotd-player-copy">
            <details>
              <summary>Edit listening tags</summary>
              <div className="tape-controls">
                {Object.entries(choices).map(([key, values]) => (
                  <select key={key} aria-label={'Tag ' + key} value={tags[selected.videoId]?.[key] || ''}
                    onChange={event => tag(key, event.target.value)}>
                    <option value="">Add {key}</option>
                    {values.map(value => <option key={value}>{value}</option>)}
                  </select>
                ))}
                <small>{saved ? 'Saved on this device only.' : 'Only available until you leave.'}</small>
              </div>
            </details>
            <a href={selected.href} target="_blank" rel="noreferrer">Open on YouTube</a>
          </div>
        </div>
        <div className="eotd-card-grid">
          {matches.map(session => <button key={session.videoId} aria-pressed={selected === session}
            className={`eotd-session-card${selected === session ? ' active' : ''}`}
            onClick={() => {
              onSelect(session)
              document.getElementById('archive').scrollIntoView({ block: 'start' })
            }}>
            <img src={`https://img.youtube.com/vi/${session.videoId}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
            <span className="eotd-session-copy">
              <strong>{session.title}</strong>
              <small>{[session.year, tags[session.videoId]?.mood, tags[session.videoId]?.instrument].filter(Boolean).join(' · ')}</small>
            </span>
          </button>)}
        </div>
      </>}
    </div>
  )
}
