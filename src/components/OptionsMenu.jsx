import { useState } from 'react'
import { IconClose } from './Icons'

export const RomajiVisibilityStorageKey = 'shouldShowRomaji'

export const OptionsMenu = ({
  isVisible,
  showRomaji,
  toggleRomaji,
  soundEnabled,
  onToggleSound,
  roundSummaryEnabled,
  onToggleRoundSummary,
  onOpenStats,
  onResetProgress,
  onClose
}) => {
  const [confirmReset, setConfirmReset] = useState(false)

  if (!isVisible) {
    return null
  }

  const onToggleRomaji = () => {
    const next = !showRomaji
    localStorage.setItem(RomajiVisibilityStorageKey, String(next))
    toggleRomaji(next)
  }

  const handleClose = () => {
    setConfirmReset(false)
    onClose()
  }

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true)
      return
    }
    onResetProgress()
    setConfirmReset(false)
    onClose()
  }

  return (
    <div className="options-menu" onClick={handleClose}>
      <div className="options-menu-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Preferences">
        <div className="review-menu-header">
          <h2>Preferences</h2>
          <button type="button" className="review-close-icon" onClick={handleClose} aria-label="Close options">
            <IconClose size={14} />
          </button>
        </div>

        <div className="options-list">
          <button type="button" className="options-toggle-btn" onClick={onToggleRomaji}>
            <span>Romaji Readings</span>
            <span className={`options-state${showRomaji ? ' is-on' : ''}`}>{showRomaji ? 'On' : 'Off'}</span>
          </button>

          <button type="button" className="options-toggle-btn" onClick={onToggleSound}>
            <span>Sound Effects</span>
            <span className={`options-state${soundEnabled ? ' is-on' : ''}`}>{soundEnabled ? 'On' : 'Off'}</span>
          </button>

          <button type="button" className="options-toggle-btn" onClick={onToggleRoundSummary}>
            <span>Burst Summary Plaque</span>
            <span className={`options-state${roundSummaryEnabled ? ' is-on' : ''}`}>{roundSummaryEnabled ? 'On' : 'Off'}</span>
          </button>
        </div>

        <button
          type="button"
          className="options-action-btn"
          onClick={() => {
            handleClose()
            onOpenStats()
          }}>
          Dojo Record &amp; Seals
        </button>

        <div className="options-shortcuts">
          <span>← / → Swipe</span>
          <span>S Save</span>
          <span>Ctrl+Z Undo</span>
        </div>

        <div className="options-footer">
          <button type="button" className={`options-reset-btn${confirmReset ? ' is-armed' : ''}`} onClick={handleReset}>
            {confirmReset ? 'Confirm Reset Progress' : 'Reset Progress'}
          </button>
          <button type="button" className="options-close-btn" onClick={handleClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
