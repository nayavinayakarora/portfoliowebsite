import { useEffect, useRef, useState } from 'react'
import { findWork } from '../discovery'
import Buddy from './Buddy'
import { PET_NAMES } from './hero/pixelPets'

export default function AstraGuide({ entries, onVisit, onClose, pet }) {
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  const results = findWork(entries, query)
  useEffect(() => {
    const node = dialog.current
    node.showModal()
    return () => node.close()
  }, [])

  return (
    <dialog ref={dialog} className="astra-guide" aria-labelledby="astra-heading" onCancel={onClose}
      onClick={event => { if (event.target === dialog.current) onClose() }}>
      <div className="astra-inner">
        <header>
          <Buddy kind={pet} />
          <h2 id="astra-heading">Ask {PET_NAMES[pet]}</h2>
          <button aria-label="Close guide" onClick={onClose}>×</button>
        </header>
        <input type="search" aria-label="Find work" placeholder="Try “show me experimental work”"
          value={query} onChange={event => setQuery(event.target.value)} />
        <div className="astra-picks">
          {['Experimental', 'Game audio', 'Live', 'Teaching'].map(topic =>
            <button key={topic} aria-pressed={query === topic} onClick={() => setQuery(query === topic ? '' : topic)}>{topic}</button>)}
        </div>
        <div className="astra-paths" aria-live="polite">
          {query.trim() ? results.length ? results.map(item =>
            <button key={item.id} onClick={() => onVisit(item)}>
              <span>{item.title}<small>{item.category}</small></span>
            </button>) : <p>No match. Try a title, instrument or style.</p> : <>
            <a href={`?view=studio&pet=${pet}&mode=duet#duet`}>Play a duet</a>
            <a href={`?view=studio&pet=${pet}&mode=challenge#challenge`}>Give me a challenge</a>
            <button onClick={() => onVisit({ id: 'archive' })}>EOTD time machine</button>
          </>}
        </div>
      </div>
    </dialog>
  )
}
