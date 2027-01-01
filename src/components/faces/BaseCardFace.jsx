import { FitText } from '../FitText'

export const BaseCardFace = ({ main, subtitle, levelLabel, masteryLevel = 0 }) => {
  return (
    <div className="card-center-block">
      {subtitle && (
        <h2 className="card-subtitle">
          <FitText minSize={14} maxSize={24} wrapText={true}>
            {subtitle}
          </FitText>
        </h2>
      )}

      <h1 className="card-main">
        <FitText minSize={20} maxSize={58} wrapText={true}>
          {main}
        </FitText>
      </h1>

      {(levelLabel || masteryLevel > 0) && (
        <div className={`card-meta-row${masteryLevel >= 3 ? ' is-mastered' : ''}`}>
          <span className="card-meta-rule" aria-hidden="true" />
          <div className="card-meta-caption">
            {levelLabel && <span className="card-level-badge">{levelLabel}</span>}
            {masteryLevel > 0 && (
              <span className="card-mastery-pips" title={masteryLevel >= 3 ? 'Mastered' : 'Learning'}>
                {[1, 2, 3].map((step) => (
                  <span key={step} className={`card-mastery-pip${masteryLevel >= step ? ' is-filled' : ''}`} />
                ))}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
