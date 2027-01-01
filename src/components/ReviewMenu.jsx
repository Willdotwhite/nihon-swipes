export const ReviewMenu = ({
  isVisible,
  reviewList,
  isReviewMode,
  onStartReviewMode,
  onExitReviewMode,
  onRemoveCard,
  onClearAll,
  onClose
}) => {
  if (!isVisible) {
    return null
  }

  return (
    <div className="options-menu" onClick={onClose}>
      <div className="review-menu-content" onClick={(e) => e.stopPropagation()}>
        <div className="review-menu-header">
          <h2>Review List ({reviewList.length})</h2>
          <button type="button" className="review-close-icon" onClick={onClose} aria-label="Close review list">
            ✕
          </button>
        </div>

        {reviewList.length === 0 ? (
          <p className="review-empty">Tap ☆ Save while swiping (or press S) to save words and phrases for later.</p>
        ) : (
          <>
            <div className="review-actions">
              {isReviewMode ? (
                <button type="button" className="review-primary-btn" onClick={onExitReviewMode}>
                  Back to Normal Deck
                </button>
              ) : (
                <button type="button" className="review-primary-btn" onClick={onStartReviewMode}>
                  Practice Review Deck
                </button>
              )}
              <button type="button" className="review-secondary-btn" onClick={onClearAll}>
                Clear All
              </button>
            </div>

            <ul className="review-items">
              {reviewList.map((card) => (
                <li key={card.getId()} className="review-item">
                  <div className="review-item-text">
                    <div className="review-item-jp">
                      <span className="review-item-main">{card.getKanjiOrFurigana()}</span>
                      {card.hasKanji() && <span className="review-item-reading">{card.furigana}</span>}
                      <span className="review-item-level">{card.getLevelLabel()}</span>
                    </div>
                    <div className="review-item-meaning">
                      {card.meaning}
                      <span className="review-item-romaji"> ({card.romaji})</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="review-remove-btn"
                    onClick={() => onRemoveCard(card)}
                    aria-label={`Remove ${card.getKanjiOrFurigana()} from review list`}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
