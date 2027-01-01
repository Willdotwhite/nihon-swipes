import { useState } from 'react'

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
      <div className="options-menu-content" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Options">
        <div className="review-menu-header">
          <h2>Options</h2>
          <button type="button" className="review-close-icon" onClick={handleClose} aria-label="Close options">
            ✕
          </button>
        </div>

        <button type="button" className="options-toggle-btn" onClick={onToggleRomaji}>
          <span>Romaji Hints</span>
          <span className={`options-pill${showRomaji ? ' is-on' : ''}`}>{showRomaji ? 'ON' : 'OFF'}</span>
        </button>

        <button type="button" className="options-toggle-btn" onClick={onToggleSound}>
          <span>Sound Effects</span>
          <span className={`options-pill${soundEnabled ? ' is-on' : ''}`}>{soundEnabled ? 'ON' : 'OFF'}</span>
        </button>

        <button type="button" className="options-toggle-btn" onClick={onToggleRoundSummary}>
          <span>Burst Summary Card</span>
          <span className={`options-pill${roundSummaryEnabled ? ' is-on' : ''}`}>{roundSummaryEnabled ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          className="options-action-btn"
          onClick={() => {
            handleClose()
            onOpenStats()
          }}>
          Dojo Profile &amp; Badges
        </button>

        <div className="options-shortcuts">
          <span>← / → Swipe</span>
          <span>S Save</span>
          <span>Ctrl+Z Undo</span>
        </div>

        <div className="options-footer">
          <button type="button" className={`options-reset-btn${confirmReset ? ' is-armed' : ''}`} onClick={handleReset}>
            {confirmReset ? 'Tap again to wipe XP & stats' : 'Reset Progress'}
          </button>
          <button type="button" className="options-close-btn" onClick={handleClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
