import { useLayoutEffect, useRef } from 'react'

export const FitText = ({ children, minSize = 16, maxSize = 60, wrapText = true }) => {
  const spanRef = useRef(null)

  useLayoutEffect(() => {
    const el = spanRef.current
    const parent = el?.parentElement
    if (!el || !parent) return

    const fit = () => {
      const parentStyle = window.getComputedStyle(parent)
      const paddingX = parseFloat(parentStyle.paddingLeft) + parseFloat(parentStyle.paddingRight)
      const availableWidth = parent.clientWidth - paddingX
      if (availableWidth <= 0) return

      el.style.maxWidth = 'none'
      el.style.whiteSpace = 'nowrap'
      el.style.fontSize = `${maxSize}px`

      const naturalWidth = el.scrollWidth
      let nextSize = maxSize
      let shouldWrap = false

      if (naturalWidth > availableWidth) {
        const scaled = Math.floor((availableWidth / naturalWidth) * maxSize)
        if (scaled < minSize) {
          nextSize = minSize
          shouldWrap = wrapText
        } else {
          nextSize = scaled
        }
      }

      el.style.fontSize = `${nextSize}px`
      while (nextSize > minSize && el.scrollWidth > availableWidth) {
        nextSize -= 1
        el.style.fontSize = `${nextSize}px`
      }

      if (wrapText && el.scrollWidth > availableWidth) {
        shouldWrap = true
      }

      el.style.whiteSpace = shouldWrap ? 'normal' : 'nowrap'
      el.style.maxWidth = '100%'
    }

    fit()

    const observer = new ResizeObserver(fit)
    observer.observe(parent)
    return () => observer.disconnect()
  }, [children, minSize, maxSize, wrapText])

  return (
    <span
      ref={spanRef}
      style={{
        display: 'inline-block',
        lineHeight: 1.15,
        overflowWrap: wrapText ? 'break-word' : 'normal'
      }}>
      {children}
    </span>
  )
}
