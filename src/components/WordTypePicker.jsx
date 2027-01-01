import wordTypes from '../helpers/WordTypes'
import { IconBookmark, IconReviewDeck, IconSettings, IconUndo } from './Icons'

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
    <footer className="imperial-footer">
      <div className="imperial-footer-inner">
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

        <span className="footer-divider" aria-hidden="true" />

        <div className="bottom-actions-group">
          <button
            type="button"
            className="footer-btn undo-btn"
            disabled={!canUndo}
            onClick={onUndo}
            title={isBlitzMode ? 'Undo disabled during 60s Blitz' : 'Undo last swipe (Ctrl/Cmd+Z)'}>
            <IconUndo size={13} />
            <span>Undo</span>
          </button>

          <button
            type="button"
            className={`footer-btn review-save-btn${isActiveCardSaved ? ' is-saved' : ''}`}
            disabled={!canSaveActiveCard}
            onClick={onToggleSaveActiveCard}
            title="Save current card to Review List (S)">
            <IconBookmark size={13} filled={isActiveCardSaved} />
            <span>{isActiveCardSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button type="button" className={`footer-btn review-list-btn${isReviewMode ? ' is-active' : ''}`} onClick={onOpenReviewMenu}>
            <IconReviewDeck size={13} />
            <span>Review{reviewCount > 0 ? ` · ${reviewCount}` : ''}</span>
          </button>

          <button
            type="button"
            className="footer-icon-btn options-gear-btn"
            onClick={toggleOptionsBar}
            aria-label="Options"
            title="Options">
            <IconSettings size={15} />
          </button>
        </div>
      </div>
    </footer>
  )
}
