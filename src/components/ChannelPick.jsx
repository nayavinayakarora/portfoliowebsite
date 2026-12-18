import { useEffect, useState } from 'react'
import { channelVideos } from '../channelVideos'
import { reelEmbedUrl, shuffleReelVideos } from '../videoReel'

const lastPickKey = 'vinayak-channel-last-pick'

function initialDeck() {
  let previous
  try { previous = sessionStorage.getItem(lastPickKey) } catch { /* Private browsing */ }
  return shuffleReelVideos(channelVideos, previous)
}

export function VideoScreen({ id, title, playlist }) {
  const [playing, setPlaying] = useState(false)
  const src = reelEmbedUrl(id) + (playlist ? `&list=${playlist}` : '')
  return (
      <div className="channel-screen">
        {playing ? (
          <iframe title={title} src={src} allowFullScreen
            allow="autoplay; encrypted-media; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />
        ) : (
          <button type="button" aria-label={`Play ${title}`} onClick={() => setPlaying(true)}>
            <img loading="lazy" decoding="async" src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" />
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4h2v1h2v2h3v2h3v2h3v2h-3v2h-3v2h-3v2H9v1H7z" /></svg>
          </button>
        )}
      </div>
  )
}

export default function ChannelPick() {
  const [deck, setDeck] = useState(initialDeck)
  const { id, title } = deck[0]

  useEffect(() => {
    try { sessionStorage.setItem(lastPickKey, id) } catch { /* Shuffle still works in memory. */ }
  }, [id])

  function nextVideo() {
    setDeck(deck.length > 1 ? deck.slice(1) : shuffleReelVideos(channelVideos, id))
  }

  return (
    <article className="playlist-panel channel-pick" aria-label="Random video from Vinayak Arora">
      <p className="panel-label">YouTube</p>
      <h3>From my channel</h3>
      <VideoScreen key={id} id={id} title={title} />
      <a className="channel-title" aria-live="polite" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">{title} ↗</a>
      <div className="channel-actions">
        <button type="button" className="secondary-button" onClick={nextVideo}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h4l10 12h4m-4-4 4 4-4 4M3 18h4l3-4m4-5 3-3h4m-4-4 4 4-4 4" /></svg>
          Shuffle
        </button>
        <a href="https://www.youtube.com/@VinayakArora/videos" target="_blank" rel="noreferrer">View channel ↗</a>
      </div>
    </article>
  )
}
