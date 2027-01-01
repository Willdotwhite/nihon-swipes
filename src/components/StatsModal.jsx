import { ALL_CORPUS, CORPUS_BY_LEVEL } from '../cards/corpus'
import { LEVEL_CATEGORIES } from '../helpers/LevelCategories'
import { BADGES, DAILY_GOAL_OPTIONS, countMasteredWords, getMasteryLevel, getRankInfo } from '../helpers/Gamification'
import { BadgeMon, IconBlitz, IconClose, IconStreak } from './Icons'

export const StatsModal = ({ isVisible, progress, onChangeDailyGoal, onClose }) => {
  if (!isVisible) return null

  const rank = getRankInfo(progress.xp)
  const accuracyPct = progress.totalSwipes > 0 ? Math.round((progress.totalCorrect / progress.totalSwipes) * 100) : 0
  const masteredTotal = countMasteredWords(progress.mastery)
  const unlockedSet = new Set(progress.badges || [])
  const sortedBadges = [...BADGES].sort((a, b) => Number(unlockedSet.has(b.id)) - Number(unlockedSet.has(a.id)))
  const dailyPct = Math.min(100, Math.round((progress.todayCount / Math.max(1, progress.dailyGoal)) * 100))

  const levelRows = LEVEL_CATEGORIES.map((cat) => {
    const cards = CORPUS_BY_LEVEL[cat.id] || []
    let mastered = 0
    for (const card of cards) {
      if (getMasteryLevel(progress.mastery[card.getId()]) >= 3) mastered += 1
    }
    return {
      id: cat.id,
      title: cat.title,
      total: cards.length,
      mastered,
      pct: cards.length > 0 ? Math.round((mastered / cards.length) * 100) : 0
    }
  })

  return (
    <div className="options-menu" onClick={onClose}>
      <div className="stats-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Dojo stats and stamps">
        <div className="review-menu-header">
          <h2>Dojo Record</h2>
          <button type="button" className="review-close-icon" onClick={onClose} aria-label="Close stats">
            <IconClose size={14} />
          </button>
        </div>

        <div className="stats-scroll">
          {/* Dojo Rank Plaque */}
          <div className="stats-rank-card">
            <div className="stats-rank-emblem">
              <span className="stats-rank-kanji">{rank.jp}</span>
              <span className="stats-rank-lv">Lv.{rank.level}</span>
            </div>
            <div className="stats-rank-meta">
              <div className="stats-rank-title">
                <strong>{rank.title}</strong>
                <span>{progress.xp} XP</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill is-gold" style={{ width: `${Math.round(rank.progressRatio * 100)}%` }} />
              </div>
              <div className="stats-rank-next">
                {rank.xpForNextLevel - rank.xpIntoLevel} XP to Lv.{rank.nextRank.level} {rank.nextRank.jp}
              </div>
            </div>
          </div>

          {/* Hairline-divided Core Metrics */}
          <div className="stats-kpi-strip">
            <div className="stats-kpi">
              <strong>{progress.totalSwipes}</strong>
              <span>Swipes</span>
            </div>
            <div className="stats-kpi">
              <strong>{accuracyPct}%</strong>
              <span>Accuracy</span>
            </div>
            <div className="stats-kpi">
              <strong>
                <IconStreak size={11} className="inline-gold-icon" />
                {progress.bestStreak}
              </strong>
              <span>Best Streak</span>
            </div>
            <div className="stats-kpi">
              <strong>
                <IconBlitz size={11} className="inline-gold-icon" />
                {progress.bestBlitzScore}
              </strong>
              <span>Best Blitz</span>
            </div>
          </div>

          {/* Daily Goal */}
          <div className="stats-section">
            <div className="stats-section-header">
              <h3>Daily Goal{progress.dailyStreak > 0 ? ` · ${progress.dailyStreak}d` : ''}</h3>
              <span>
                {progress.todayCount} / {progress.dailyGoal} today
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill is-emerald" style={{ width: `${dailyPct}%` }} />
            </div>
            <div className="daily-goal-chips">
              {DAILY_GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  className={`daily-goal-chip${progress.dailyGoal === goal ? ' is-active' : ''}`}
                  onClick={() => onChangeDailyGoal(goal)}>
                  {goal} / day
                </button>
              ))}
            </div>
          </div>

          {/* Mastery by JLPT / Category */}
          <div className="stats-section">
            <div className="stats-section-header">
              <h3>Lexicon Mastery</h3>
              <span>
                {masteredTotal} / {ALL_CORPUS.length}
              </span>
            </div>
            <div className="mastery-rows">
              {levelRows.map((row) => (
                <div key={row.id} className="mastery-row">
                  <span className="mastery-row-name">{row.title}</span>
                  <div className="progress-track mastery-row-bar">
                    <div className="progress-fill is-gold" style={{ width: `${row.pct}%` }} />
                  </div>
                  <span className="mastery-row-count">
                    {row.mastered}/{row.total}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Dojo Stamps */}
          <div className="stats-section">
            <div className="stats-section-header">
              <h3>Dojo Seals</h3>
              <span>
                {unlockedSet.size} / {BADGES.length}
              </span>
            </div>
            <div className="badges-grid">
              {sortedBadges.map((badge) => {
                const unlocked = unlockedSet.has(badge.id)
                return (
                  <div key={badge.id} className={`badge-card${unlocked ? ' is-unlocked' : ''}`} title={badge.desc}>
                    <span className="badge-icon">
                      <BadgeMon id={badge.id} size={17} />
                    </span>
                    <div className="badge-copy">
                      <strong className="badge-title">{badge.title}</strong>
                      <span className="badge-desc">{badge.desc}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
