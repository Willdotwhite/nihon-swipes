import { getBlitzGrade, getBurstGrade, getRankInfo } from '../helpers/Gamification'

export const RoundSummaryModal = ({ summary, progress, reviewList, onNextBurst, onUndoLast, onSaveCard, onSaveAllMissed }) => {
  if (!summary) return null

  const isBlitz = summary.mode === 'blitz'
  const gradeInfo = isBlitz ? getBlitzGrade(summary.blitzScore) : getBurstGrade(summary.correctCount, summary.totalCount)
  const accuracyPct = summary.totalCount > 0 ? Math.round((summary.correctCount / summary.totalCount) * 100) : 0
  const rank = getRankInfo(progress.xp)
  const dailyPct = Math.min(100, Math.round((progress.todayCount / Math.max(1, progress.dailyGoal)) * 100))

  // Deduplicate missed cards in this round
  const missedMap = new Map()
  for (const r of summary.results) {
    if (!r.wasCorrect && r.card && !missedMap.has(r.card.getId())) {
      missedMap.set(r.card.getId(), r.card)
    }
  }
  const missedCards = Array.from(missedMap.values())
  const savedIds = new Set(reviewList.map((c) => c.getId()))
  const unsavedMissedCount = missedCards.filter((c) => !savedIds.has(c.getId())).length
  const totalRoundXp = (summary.xpEarnedInRound || 0) + (summary.bonusXp || 0)

  return (
    <div className="options-menu summary-backdrop" onClick={onNextBurst}>
      <div className="summary-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Round summary">
        <div className="summary-hero">
          <div className={`hanko-stamp hanko-tone-${gradeInfo.tone}`} aria-label={`Rank ${gradeInfo.grade}`}>
            <span className="hanko-kanji">{gradeInfo.stamp}</span>
            <span className="hanko-grade">{gradeInfo.grade}</span>
          </div>

          <div className="summary-hero-text">
            <div className="summary-kicker">
              {isBlitz ? '60s Blitz Complete' : summary.isReviewMode ? 'Review Burst Complete' : '10-Card Burst Complete'}
              {summary.isNewBlitzBest && <span className="summary-new-best">NEW BEST!</span>}
            </div>
            <h2 className="summary-title">{gradeInfo.label}</h2>
            {summary.leveledUp && (
              <div className="summary-levelup-chip">
                🎉 Rank Up! Lv.{rank.level} {rank.jp} ({rank.title})
              </div>
            )}
          </div>
        </div>

        <div className="summary-stats-grid">
          {isBlitz ? (
            <div className="summary-stat-tile is-highlight">
              <span className="summary-stat-val">{summary.blitzScore}</span>
              <span className="summary-stat-lbl">Blitz Score</span>
            </div>
          ) : (
            <div className="summary-stat-tile is-highlight">
              <span className="summary-stat-val">
                {summary.correctCount}/{summary.totalCount}
              </span>
              <span className="summary-stat-lbl">{accuracyPct}% Accuracy</span>
            </div>
          )}

          <div className="summary-stat-tile">
            <span className="summary-stat-val">🔥 {summary.bestStreak}</span>
            <span className="summary-stat-lbl">Best Streak</span>
          </div>

          <div className="summary-stat-tile">
            <span className="summary-stat-val">+{totalRoundXp}</span>
            <span className="summary-stat-lbl">XP Earned</span>
          </div>
        </div>

        {(summary.bonusXp > 0 || summary.quickCount > 0 || isBlitz) && (
          <div className="summary-bonus-row">
            {isBlitz && (
              <span className="summary-bonus-chip">
                {summary.correctCount}/{summary.totalCount} ({accuracyPct}%)
              </span>
            )}
            {summary.quickCount > 0 && <span className="summary-bonus-chip">⚡ {summary.quickCount} Quick</span>}
            {!isBlitz && summary.totalCount >= 5 && summary.correctCount === summary.totalCount && (
              <span className="summary-bonus-chip is-gold">極 +50 Flawless</span>
            )}
            {summary.bonusXp > 0 && <span className="summary-bonus-chip">+{summary.bonusXp} Burst Bonus</span>}
          </div>
        )}

        {/* Rank & Daily Goal bars */}
        <div className="summary-bars">
          <div className="summary-bar-row">
            <div className="summary-bar-labels">
              <span>
                Lv.{rank.level} {rank.jp} · {rank.title}
              </span>
              <span>
                {rank.xpIntoLevel}/{rank.xpForNextLevel} XP
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill is-gold" style={{ width: `${Math.round(rank.progressRatio * 100)}%` }} />
            </div>
          </div>

          <div className="summary-bar-row">
            <div className="summary-bar-labels">
              <span>Daily Goal {progress.dailyStreak > 0 ? `· 🔥 ${progress.dailyStreak}d streak` : ''}</span>
              <span>
                {progress.todayCount}/{progress.dailyGoal} cards
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill is-emerald" style={{ width: `${dailyPct}%` }} />
            </div>
          </div>
        </div>

        {/* Missed words quick review saver */}
        {missedCards.length > 0 && (
          <div className="summary-missed">
            <div className="summary-missed-header">
              <span>Missed ({missedCards.length})</span>
              {unsavedMissedCount > 0 && (
                <button type="button" className="summary-save-all-btn" onClick={() => onSaveAllMissed(missedCards)}>
                  + Save All to Review
                </button>
              )}
            </div>
            <ul className="summary-missed-list">
              {missedCards.map((card) => {
                const saved = savedIds.has(card.getId())
                return (
                  <li key={card.getId()} className="summary-missed-item">
                    <div className="summary-missed-copy">
                      <strong>{card.getKanjiOrFurigana()}</strong>
                      {card.hasKanji() && <span className="summary-missed-reading">{card.furigana}</span>}
                      <span className="summary-missed-meaning">— {card.meaning}</span>
                    </div>
                    <button type="button" className={`summary-missed-btn${saved ? ' is-saved' : ''}`} onClick={() => onSaveCard(card)}>
                      {saved ? '★' : '+ Review'}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <div className="summary-actions">
          {!isBlitz && onUndoLast && (
            <button type="button" className="review-secondary-btn" onClick={onUndoLast}>
              ↩ Undo Last
            </button>
          )}
          <button type="button" className="summary-next-btn" onClick={onNextBurst}>
            {isBlitz ? 'Sprint Again ⚡' : 'Next Burst →'}
          </button>
        </div>
      </div>
    </div>
  )
}
