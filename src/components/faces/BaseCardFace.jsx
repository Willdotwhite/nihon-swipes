import { FitText } from '../FitText'

export const BaseCardFace = ({ main, subtitle, levelLabel }) => {
  return (
    <>
      {subtitle && (
        <h2 className="card-subtitle">
          <FitText minSize={14} maxSize={28} wrapText={true}>
            {subtitle}
          </FitText>
        </h2>
      )}

      <h1 className="card-main">
        <FitText minSize={20} maxSize={60} wrapText={true}>
          {main}
        </FitText>
      </h1>

      {levelLabel && <span className="card-level-badge">{levelLabel}</span>}
    </>
  )
}
