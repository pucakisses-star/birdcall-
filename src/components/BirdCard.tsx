import type { Bird } from '../data/birds'

interface Props {
  bird: Bird
  selected: boolean
  onOpen: (bird: Bird) => void
}

export function BirdCard({ bird, selected, onOpen }: Props) {
  return (
    <button className={`card${selected ? ' selected' : ''}`} onClick={() => onOpen(bird)}>
      <div className="avatar" aria-hidden>
        {bird.emoji}
      </div>
      <div className="meta">
        <div className="name">{bird.commonName}</div>
        <div className="sci">{bird.scientificName}</div>
      </div>
      <span className="play-mini" aria-hidden>
        ▶
      </span>
    </button>
  )
}
