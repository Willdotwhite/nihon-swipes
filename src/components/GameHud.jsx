import { getComboTier, getRankInfo } from '../helpers/Gamification'
import { IconBlitz, IconCheck, IconSoundOff, IconSoundOn, IconStreak } from './Icons'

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
      <div className="game-hud-inner">
        {/* Left: Minimal architectural Burst / 60s switch */}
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
            <IconBlitz size={11} className="hud-bolt-icon" />
            <span>60s</span>
          </button>
        </div>

        {/* Center: Diamond progress markers (Burst) OR hairline timer (Blitz) + refined streak */}
        <div className="hud-center">
          {isBlitz ? (
            <div className={`hud-blitz-track${blitzUrgent ? ' is-urgent' : ''}`}>
              <span className="hud-blitz-time">
                {hudState.blitzPhase === 'ready'
                  ? '60s · Ready'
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
              <IconStreak size={11} className="hud-streak-icon" />
              <span>{hudState.streak}</span>
              {combo.shortLabel && <span className="hud-combo-badge">{combo.shortLabel}</span>}
            </div>
          )}
        </div>

        {/* Right: Dojo Rank & Daily tally + hairline sound toggle */}
        <div className="hud-right">
          <button
            type="button"
            className={`hud-rank-btn${dailyDone ? ' is-goal-done' : ''}`}
            onClick={onOpenStats}
            title={`Dojo Lv.${rank.level} ${rank.jp} (${progress.xp} XP) · Daily goal ${progress.todayCount}/${progress.dailyGoal}`}>
            <span className="hud-rank-jp">{rank.jp}</span>
            <span className="hud-rank-lv">Lv.{rank.level}</span>
            <span className="hud-daily-mini">
              <span className="hud-daily-mini-bar">
                <span className="hud-daily-mini-fill" style={{ width: `${dailyPct}%` }} />
              </span>
              <span className="hud-daily-mini-text">
                {dailyDone ? <IconCheck size={10} /> : `${progress.todayCount}/${progress.dailyGoal}`}
              </span>
            </span>
          </button>

          <button
            type="button"
            className={`hud-sound-btn${soundEnabled ? '' : ' is-muted'}`}
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound On' : 'Sound Muted'}>
            {soundEnabled ? <IconSoundOn size={14} /> : <IconSoundOff size={14} />}
          </button>
        </div>
      </div>
    </div>
  )
}
