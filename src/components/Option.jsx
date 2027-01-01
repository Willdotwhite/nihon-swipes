import { IconChevronLeft, IconChevronRight } from './Icons'

export const Option = ({ side, text }) => {
  return (
    <>
      <div className={`card-option card-option-${side} card-option-top`}>
        {side === 'left' && <IconChevronLeft size={11} className="card-option-arrow" />}
        <span className="card-option-label">{text}</span>
        {side === 'right' && <IconChevronRight size={11} className="card-option-arrow" />}
      </div>
      <div className={`card-option card-option-${side} card-option-bottom`} aria-hidden="true">
        {side === 'left' && <IconChevronLeft size={11} className="card-option-arrow" />}
        <span className="card-option-label">{text}</span>
        {side === 'right' && <IconChevronRight size={11} className="card-option-arrow" />}
      </div>
    </>
  )
}
