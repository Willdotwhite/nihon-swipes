import { FitText } from '../FitText'

const MASTERY_STARS = ['', '★☆☆', '★★☆', '★★★']

export const BaseCardFace = ({ main, subtitle, levelLabel, masteryLevel = 0 }) => {
  const stars = MASTERY_STARS[masteryLevel] || ''

  return (
    <div className="card-center-block">
      {subtitle && (
        <h2 className="card-subtitle">
          <FitText minSize={14} maxSize={26} wrapText={true}>
            {subtitle}
          </FitText>
        </h2>
      )}

      <h1 className="card-main">
        <FitText minSize={20} maxSize={58} wrapText={true}>
          {main}
        </FitText>
      </h1>

      {(levelLabel || stars) && (
        <div className={`card-meta-row${masteryLevel >= 3 ? ' is-mastered' : ''}`}>
          {levelLabel && <span className="card-level-badge">{levelLabel}</span>}
          {stars && (
            <span className="card-mastery-stars" title={masteryLevel >= 3 ? 'Mastered' : 'Learning'}>
              {stars}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
