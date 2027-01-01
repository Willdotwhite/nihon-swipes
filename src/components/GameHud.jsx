import { getComboTier, getRankInfo } from '../helpers/Gamification'

export const GameHud = ({ gameMode, isReviewMode, onSelectGameMode, hudState, progress, soundEnabled, onToggleSound, onOpenStats }) => {
  const rank = getRankInfo(progress.xp)
  const combo = getComboTier(hudState.streak)
  const isBlitz = !isReviewMode && gameMode === 'blitz'
  const dailyDone = progress.todayCount >= progress.dailyGoal
  const dailyPct = Math.min(100, Math.round((progress.todayCount / Math.max(1, progress.dailyGoal)) * 100))

  const pipsCount = Math.max(1, hudState.roundTotal || 10)
  const results = hudState.roundResults || []
  const blitzPct = Math.max(0, Math.min(100, (hudState.blitzTimeLeft / 60) * 100))
  const blitzUrgent = hudState.blitzPhase === 'running' && hudState.blitzTimeLeft <= 10

  return (
    <div className={`game-hud${combo.isFever ? ' is-fever' : ''}`} role="region" aria-label="Game status">
      {/* Left: Burst / 60s Blitz switch (or Review pill) */}
      <div className="hud-mode-switch" role="tablist" aria-label="Play mode">
        <button
          type="button"
          role="tab"
          aria-selected={!isBlitz}
          className={`hud-mode-btn${!isBlitz ? ' is-active' : ''}`}
          onClick={() => onSelectGameMode('burst')}>
          {isReviewMode ? 'Review' : 'Burst'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isBlitz}
          className={`hud-mode-btn hud-blitz-btn${isBlitz ? ' is-active' : ''}`}
          onClick={() => onSelectGameMode('blitz')}
          title="60-second timed Blitz sprint">
          <svg className="hud-bolt-icon" width="11" height="11" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M13 2L3 14h7l-1 8 10-12h-7l1-8z" />
          </svg>
          <span>60s</span>
        </button>
      </div>

      {/* Center: Progress pips (Burst) OR Countdown + Score (Blitz) + Live Streak */}
      <div className="hud-center">
        {isBlitz ? (
          <div className={`hud-blitz-track${blitzUrgent ? ' is-urgent' : ''}`}>
            <span className="hud-blitz-time">
              {hudState.blitzPhase === 'ready'
                ? '60s · Go!'
                : hudState.blitzPhase === 'finished'
                  ? '0.0s'
                  : `${Math.ceil(hudState.blitzTimeLeft)}s`}
            </span>
            <div className="hud-blitz-bar">
              <div className="hud-blitz-bar-fill" style={{ width: `${blitzPct}%` }} />
            </div>
            <span className="hud-blitz-score">{hudState.blitzScore}</span>
          </div>
        ) : (
          <div className="hud-pips" aria-label={`Progress ${results.length} of ${pipsCount}`}>
            {Array.from({ length: pipsCount }, (_, i) => {
              const res = results[i]
              let stateClass = 'is-pending'
              if (res) {
                stateClass = res.wasCorrect ? (res.isQuick ? 'is-quick' : 'is-correct') : 'is-wrong'
              } else if (i === results.length) {
                stateClass = 'is-current'
              }
              return <span key={i} className={`hud-pip ${stateClass}`} />
            })}
          </div>
        )}

        {hudState.streak > 0 && (
          <div
            key={hudState.streak}
            className={`hud-streak-pill${combo.tier >= 3 ? ' is-fever' : combo.tier >= 1 ? ' is-hot' : ''}`}
            title={`Current streak: ${hudState.streak}`}>
            <span className="hud-streak-flame" aria-hidden="true">
              🔥
            </span>
            <span>{hudState.streak}</span>
            {combo.shortLabel && <span className="hud-combo-badge">{combo.shortLabel}</span>}
          </div>
        )}
      </div>

      {/* Right: Dojo Rank & Daily Goal pill + Sound toggle */}
      <div className="hud-right">
        <button
          type="button"
          className={`hud-rank-btn${dailyDone ? ' is-goal-done' : ''}`}
          onClick={onOpenStats}
          title={`Dojo Lv.${rank.level} ${rank.jp} (${progress.xp} XP) · Daily goal ${progress.todayCount}/${progress.dailyGoal}`}>
          <span className="hud-rank-lv">Lv.{rank.level}</span>
          <span className="hud-rank-jp">{rank.jp}</span>
          <span className="hud-daily-mini">
            <span className="hud-daily-mini-bar">
              <span className="hud-daily-mini-fill" style={{ width: `${dailyPct}%` }} />
            </span>
            <span className="hud-daily-mini-text">{dailyDone ? '✓' : `${progress.todayCount}/${progress.dailyGoal}`}</span>
          </span>
        </button>

        <button
          type="button"
          className={`hud-sound-btn${soundEnabled ? '' : ' is-muted'}`}
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Sound On' : 'Sound Muted'}>
          {soundEnabled ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}
