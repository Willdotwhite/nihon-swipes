export const Option = ({ side, text }) => {
  const arrow = side === 'left' ? '‹' : '›'

  return (
    <>
      <div className={`card-option card-option-${side} card-option-top`}>
        {side === 'left' && <span className="card-option-arrow">{arrow}</span>}
        <span className="card-option-label">{text}</span>
        {side === 'right' && <span className="card-option-arrow">{arrow}</span>}
      </div>
      <div className={`card-option card-option-${side} card-option-bottom`} aria-hidden="true">
        {side === 'left' && <span className="card-option-arrow">{arrow}</span>}
        <span className="card-option-label">{text}</span>
        {side === 'right' && <span className="card-option-arrow">{arrow}</span>}
      </div>
    </>
  )
}
