import { useCallback, useEffect, useRef } from 'react'
import { animated, to, useSpring } from '@react-spring/web'
import { Card } from './Card'

// Helpers that curate spring data later interpolated into CSS transforms
const toCard = (i, fastDeal = false) => ({
  x: 0,
  y: i * -4,
  scale: 1,
  rot: -7 + Math.random() * 14,
  delay: i * (fastDeal ? 25 : 70)
})
const fromCard = () => ({ x: 0, rot: 0, scale: 1.35, y: -900 })

// Interpolates rotation and scale into a 3D CSS transform
const trans = (r, s) => `perspective(1500px) rotateX(22deg) rotateY(${r / 10}deg) rotateZ(${r}deg) scale(${s})`

const VELOCITY_WINDOW_MS = 100
const SWIPE_VELOCITY_THRESHOLD = 0.2
const SWIPE_MIN_FLICK_DISTANCE = 15
const SWIPE_DISTANCE_THRESHOLD = 95
const SWIPE_HINT_THRESHOLD = 22
const RECALL_SPRING_CONFIG = { friction: 34, tension: 290 }

export const AnimatedCard = ({
  cardNumber,
  testMode,
  card,
  randomCard,
  correctSide,
  showRomaji,
  masteryLevel = 0,
  onSwiped,
  resetCount,
  fastDeal = false,
  isInputLocked = false,
  recallNonce = 0,
  startSwipedDir = null,
  recallFromDir = null,
  registerSwipeHandler
}) => {
  const [springProps, api] = useSpring(() => {
    if (startSwipedDir) {
      const offX = (200 + window.innerWidth) * startSwipedDir
      return {
        from: { x: offX, y: cardNumber * -4, scale: 1, rot: startSwipedDir * 15 },
        to: { x: offX, y: cardNumber * -4, scale: 1, rot: startSwipedDir * 15 },
        immediate: true
      }
    }
    if (recallFromDir) {
      const offX = (200 + window.innerWidth) * recallFromDir
      return {
        from: { x: offX, y: cardNumber * -4, scale: 1, rot: recallFromDir * 15 },
        to: { ...toCard(cardNumber, false), delay: 0 },
        config: RECALL_SPRING_CONFIG
      }
    }
    return { ...toCard(cardNumber, fastDeal), from: fromCard() }
  })

  const cardElRef = useRef(null)
  const hasSwipedRef = useRef(Boolean(startSwipedDir))
  const dragRef = useRef({ active: false, pointerId: null, startX: 0, samples: [] })
  const onSwipedRef = useRef(onSwiped)
  onSwipedRef.current = onSwiped
  const correctSideRef = useRef(correctSide)
  correctSideRef.current = correctSide
  const isInputLockedRef = useRef(isInputLocked)
  isInputLockedRef.current = isInputLocked

  const clearDragVisuals = useCallback(() => {
    const el = cardElRef.current
    if (!el) return
    el.removeAttribute('data-dragging')
    el.removeAttribute('data-swipe-dir')
    el.style.setProperty('--swipe-abs', '0')
  }, [])

  const applyDragVisuals = useCallback((xDelta) => {
    const el = cardElRef.current
    if (!el) return
    const absNorm = Math.min(1, Math.abs(xDelta) / SWIPE_DISTANCE_THRESHOLD)
    el.style.setProperty('--swipe-abs', absNorm.toFixed(3))
    if (xDelta <= -SWIPE_HINT_THRESHOLD) {
      el.setAttribute('data-swipe-dir', 'left')
    } else if (xDelta >= SWIPE_HINT_THRESHOLD) {
      el.setAttribute('data-swipe-dir', 'right')
    } else {
      el.removeAttribute('data-swipe-dir')
    }
  }, [])

  const commitSwipe = useCallback(
    (dir, speed = 0.8, startRotOffset = 0) => {
      if (hasSwipedRef.current || isInputLockedRef.current) return false
      hasSwipedRef.current = true
      const dirStr = dir === -1 ? 'left' : 'right'

      const el = cardElRef.current
      if (el) {
        el.removeAttribute('data-dragging')
        el.setAttribute('data-swipe-dir', dirStr)
        el.style.setProperty('--swipe-abs', '1')
      }

      onSwipedRef.current(cardNumber, dirStr, correctSideRef.current)

      api.start({
        x: (220 + window.innerWidth) * dir,
        rot: startRotOffset + dir * 12 * Math.max(speed, 0.55),
        scale: 1,
        delay: 0,
        config: { friction: 46, tension: 220 }
      })
      return true
    },
    [api, cardNumber]
  )

  useEffect(() => {
    if (!registerSwipeHandler) return
    registerSwipeHandler(cardNumber, (dirStr) => {
      return commitSwipe(dirStr === 'left' ? -1 : 1, 1.1, dirStr === 'left' ? -4 : 4)
    })
    return () => registerSwipeHandler(cardNumber, null)
  }, [registerSwipeHandler, cardNumber, commitSwipe])

  const computeVelocity = (clientX, now) => {
    const { samples } = dragRef.current
    if (samples.length === 0) return 0

    const cutoff = now - VELOCITY_WINDOW_MS
    let refSample = samples[0]
    for (let i = samples.length - 1; i >= 0; i--) {
      refSample = samples[i]
      if (samples[i].t <= cutoff) break
    }

    const dt = now - refSample.t
    return dt > 0 ? (clientX - refSample.x) / dt : 0
  }

  const handlePointerDown = (e) => {
    if (hasSwipedRef.current || isInputLockedRef.current) return
    if (e.pointerType === 'mouse' && e.button !== 0) return

    e.currentTarget.setPointerCapture(e.pointerId)
    const now = performance.now()
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      samples: [{ x: e.clientX, t: now }]
    }

    if (cardElRef.current) {
      cardElRef.current.setAttribute('data-dragging', 'true')
    }

    api.start({
      x: 0,
      rot: 0,
      scale: 1.07,
      delay: 0,
      config: { friction: 50, tension: 800 }
    })
  }

  const handlePointerMove = (e) => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== e.pointerId) return

    const now = performance.now()
    const xDelta = e.clientX - drag.startX
    drag.samples.push({ x: e.clientX, t: now })

    const cutoff = now - VELOCITY_WINDOW_MS
    while (drag.samples.length > 2 && drag.samples[1].t < cutoff) {
      drag.samples.shift()
    }

    applyDragVisuals(xDelta)

    api.start({
      x: xDelta,
      rot: xDelta / 85,
      scale: 1.07,
      delay: 0,
      config: { friction: 50, tension: 800 }
    })
  }

  const finishDrag = (e, cancelled) => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== e.pointerId) return

    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    drag.active = false

    const now = performance.now()
    const xDelta = e.clientX - drag.startX
    const vx = computeVelocity(e.clientX, now)
    const speed = Math.abs(vx)

    const isFastFlick = speed > SWIPE_VELOCITY_THRESHOLD && Math.abs(xDelta) > SWIPE_MIN_FLICK_DISTANCE
    const isFarDrag = Math.abs(xDelta) > SWIPE_DISTANCE_THRESHOLD
    const shouldSwipe = !cancelled && !isInputLockedRef.current && (isFastFlick || isFarDrag)

    if (shouldSwipe) {
      const dir = (isFastFlick && vx !== 0 ? vx : xDelta) < 0 ? -1 : 1
      commitSwipe(dir, speed, xDelta / 85)
    } else {
      clearDragVisuals()
      api.start({
        x: 0,
        rot: 0,
        scale: 1,
        delay: 0,
        config: { friction: 44, tension: 520 }
      })
    }
  }

  useEffect(() => {
    if (resetCount === 0) return
    hasSwipedRef.current = false
    clearDragVisuals()
    api.start(toCard(cardNumber, fastDeal))
  }, [resetCount, api, cardNumber, fastDeal, clearDragVisuals])

  useEffect(() => {
    if (recallNonce === 0) return
    hasSwipedRef.current = false
    clearDragVisuals()
    api.start({
      ...toCard(cardNumber, false),
      delay: 0,
      config: RECALL_SPRING_CONFIG
    })
  }, [recallNonce, api, cardNumber, clearDragVisuals])

  return (
    <animated.div
      className="deck-card-wrapper"
      style={{
        willChange: 'transform',
        transform: to([springProps.x, springProps.y], (x, y) => `translate3d(${x}px,${y}px,0)`)
      }}>
      <animated.div
        ref={cardElRef}
        className="deck-card"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => finishDrag(e, false)}
        onPointerCancel={(e) => finishDrag(e, true)}
        onLostPointerCapture={(e) => finishDrag(e, true)}
        style={{
          touchAction: 'none',
          willChange: 'transform',
          transform: to([springProps.rot, springProps.scale], trans)
        }}>
        <Card
          testMode={testMode}
          card={card}
          randomCard={randomCard}
          correctSide={correctSide}
          showRomaji={showRomaji}
          masteryLevel={masteryLevel}
        />
      </animated.div>
    </animated.div>
  )
}
