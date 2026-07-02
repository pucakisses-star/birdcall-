import { useState } from 'react'
import { getToken, setToken } from '../lib/ebird'

interface Props {
  onClose: () => void
  onSaved: () => void
}

export function EbirdTokenModal({ onClose, onSaved }: Props) {
  const [value, setValue] = useState(getToken())

  function save() {
    setToken(value)
    onSaved()
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="eBird API token">
        <h3>Live local bird data (optional)</h3>
        <p>
          Add a free eBird API token to see the species actually reported near your location in the last two weeks.
          Without it, BirdCall still works and shows likely species for the region.
        </p>
        <p>
          Get a token at{' '}
          <a href="https://ebird.org/api/keygen" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
            ebird.org/api/keygen
          </a>
          . It's stored only in this browser.
        </p>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Paste your eBird API token"
          spellCheck={false}
        />
        <div className="row">
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn" onClick={save}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
