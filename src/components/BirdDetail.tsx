import { useEffect, useState } from 'react'
import type { Bird } from '../data/birds'
import { fetchRecordings, type Recording } from '../lib/xenocanto'
import type { useAudioPlayer } from '../lib/useAudioPlayer'

interface Props {
  bird: Bird
  player: ReturnType<typeof useAudioPlayer>
  onClose: () => void
}

export function BirdDetail({ bird, player, onClose }: Props) {
  const [recordings, setRecordings] = useState<Recording[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    setRecordings([])
    fetchRecordings(bird.scientificName)
      .then((recs) => {
        if (cancelled) return
        setRecordings(recs)
        if (recs.length === 0) setError('No recordings found for this species yet.')
      })
      .catch(() => {
        if (!cancelled) setError('Could not reach the recording archive. Check your connection.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [bird.scientificName])

  const primary = recordings[0]
  const activeSrc = player.state.src

  return (
    <div className="overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={bird.commonName}>
        <button className="close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="hero">
          <div className="avatar" aria-hidden>
            {bird.emoji}
          </div>
          <div>
            <h2>{bird.commonName}</h2>
            <p className="sci">{bird.scientificName}</p>
            <span className="badge">{bird.family}</span>
          </div>
        </div>

        <div className="hint">
          <span className="label">Listen for</span>
          {bird.soundHint}
        </div>

        {loading && <div className="status">Loading recordings…</div>}
        {error && <div className="status error">{error}</div>}

        {primary && (
          <div className="player">
            <div className="transport">
              <button
                className="play-btn"
                onClick={() => player.toggle(primary.audioUrl)}
                aria-label={player.state.playing && activeSrc === primary.audioUrl ? 'Pause' : 'Play'}
              >
                {player.state.playing && activeSrc === primary.audioUrl ? '❚❚' : '▶'}
              </button>
              <div className="bar">
                <div
                  className="fill"
                  style={{
                    width: activeSrc === primary.audioUrl ? `${player.state.progress * 100}%` : '0%',
                  }}
                />
              </div>
            </div>
            <div className="attribution">
              Playing through your selected audio output (e.g. a paired Bluetooth speaker).
            </div>
          </div>
        )}

        {recordings.length > 1 && (
          <div className="rec-list">
            {recordings.map((rec) => {
              const active = activeSrc === rec.audioUrl
              return (
                <div key={rec.id} className={`rec${active ? ' active' : ''}`}>
                  <button
                    className="rec-play"
                    onClick={() => player.toggle(rec.audioUrl)}
                    aria-label={active && player.state.playing ? 'Pause' : 'Play recording'}
                  >
                    {active && player.state.playing ? '❚❚' : '▶'}
                  </button>
                  <div className="rec-meta">
                    <div className="rec-type">{rec.type}</div>
                    <div className="rec-sub">
                      {rec.location || 'Unknown location'} · {rec.recordist}
                    </div>
                  </div>
                  <a href={rec.pageUrl} target="_blank" rel="noreferrer">
                    source ↗
                  </a>
                </div>
              )
            })}
          </div>
        )}

        {recordings.length > 0 && (
          <div className="attribution">
            Recordings courtesy of contributors to{' '}
            <a href="https://xeno-canto.org" target="_blank" rel="noreferrer">
              Xeno-canto
            </a>
            . Please respect each recording's license and avoid excessive call playback near nesting birds.
          </div>
        )}
      </div>
    </div>
  )
}
