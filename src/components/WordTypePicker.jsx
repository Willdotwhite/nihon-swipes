import wordTypes from '../helpers/WordTypes'

export const WordTypeStorageKey = 'wordType'

export const WordTypePicker = ({
  wordType,
  setWordType,
  isReviewMode,
  onExitReviewMode,
  canUndo,
  isBlitzMode,
  onUndo,
  isActiveCardSaved,
  canSaveActiveCard,
  onToggleSaveActiveCard,
  reviewCount,
  onOpenReviewMenu,
  toggleOptionsBar
}) => {
  const updateWordType = (mode) => {
    localStorage.setItem(WordTypeStorageKey, mode.id)
    if (isReviewMode) onExitReviewMode()
    setWordType(mode)
  }

  return (
    <div className="player-menu player-menu-bottom" style={{ bottom: 0 }}>
      <div className="word-type-group" role="group" aria-label="Word type">
        {wordTypes.map((mode) => {
          const isActive = !isReviewMode && wordType.id === mode.id
          return (
            <button
              type="button"
              key={mode.id}
              className={`word-type-btn${isActive ? ' is-active' : ''}`}
              disabled={isActive}
              onClick={() => updateWordType(mode)}>
              <span className="word-type-jp">{mode.jp}</span>
              <span className="word-type-label">{mode.label}</span>
            </button>
          )
        })}
      </div>

      <div className="bottom-actions-group">
        <button
          type="button"
          className="undo-btn"
          disabled={!canUndo}
          onClick={onUndo}
          title={isBlitzMode ? 'Undo disabled during 60s Blitz' : 'Undo last swipe (Ctrl/Cmd+Z)'}>
          ↩ <span className="btn-label-sm">Undo</span>
        </button>

        <button
          type="button"
          className={`review-save-btn${isActiveCardSaved ? ' is-saved' : ''}`}
          disabled={!canSaveActiveCard}
          onClick={onToggleSaveActiveCard}
          title="Save current card to Review List (S)">
          {isActiveCardSaved ? '★ Saved' : '☆ Save'}
        </button>

        <button type="button" className={`review-list-btn${isReviewMode ? ' is-active' : ''}`} onClick={onOpenReviewMenu}>
          Review{reviewCount > 0 ? ` (${reviewCount})` : ''}
        </button>

        <button type="button" className="options-gear-btn" onClick={toggleOptionsBar} aria-label="Options" title="Options">
          <svg height="20" width="20" viewBox="0 0 512 512" aria-hidden="true">
            <path
              fill="currentColor"
              d="M487.4 315.7l-42.6-24.6c4.3-23.2 4.3-47 0-70.2l42.6-24.6c4.9-2.8 7.1-8.6 5.5-14-11.1-35.6-30-67.8-54.7-94.6-3.8-4.1-10-5.1-14.8-2.3L380.8 110c-17.9-15.4-38.5-27.3-60.8-35.1V25.8c0-5.6-3.9-10.5-9.4-11.7-36.7-8.2-74.3-7.8-109.2 0-5.5 1.2-9.4 6.1-9.4 11.7V75c-22.2 7.9-42.8 19.8-60.8 35.1L88.7 85.5c-4.9-2.8-11-1.9-14.8 2.3-24.7 26.7-43.6 58.9-54.7 94.6-1.7 5.4.6 11.2 5.5 14L67.3 221c-4.3 23.2-4.3 47 0 70.2l-42.6 24.6c-4.9 2.8-7.1 8.6-5.5 14 11.1 35.6 30 67.8 54.7 94.6 3.8 4.1 10 5.1 14.8 2.3l42.6-24.6c17.9 15.4 38.5 27.3 60.8 35.1v49.2c0 5.6 3.9 10.5 9.4 11.7 36.7 8.2 74.3 7.8 109.2 0 5.5-1.2 9.4-6.1 9.4-11.7v-49.2c22.2-7.9 42.8-19.8 60.8-35.1l42.6 24.6c4.9 2.8 11 1.9 14.8-2.3 24.7-26.7 43.6-58.9 54.7-94.6 1.5-5.5-.7-11.3-5.6-14.1zM256 336c-44.1 0-80-35.9-80-80s35.9-80 80-80 80 35.9 80 80-35.9 80-80 80z"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
