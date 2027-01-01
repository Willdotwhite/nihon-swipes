import { useEffect, useRef } from 'react'
import { animated, to, useSpring } from '@react-spring/web'
import { Card } from './Card'

// Helpers that curate spring data later interpolated into CSS transforms
const toCard = (i) => ({ x: 0, y: i * -4, scale: 1, rot: -10 + Math.random() * 20, delay: i * 100 })
const fromCard = () => ({ x: 0, rot: 0, scale: 1.5, y: -1000 })

// Interpolates rotation and scale into a 3D CSS transform
const trans = (r, s) => `perspective(1500px) rotateX(30deg) rotateY(${r / 10}deg) rotateZ(${r}deg) scale(${s})`

const VELOCITY_WINDOW_MS = 100
const SWIPE_VELOCITY_THRESHOLD = 0.2
const SWIPE_MIN_FLICK_DISTANCE = 15
const SWIPE_DISTANCE_THRESHOLD = 100
const RECALL_SPRING_CONFIG = { friction: 36, tension: 280 }

export const AnimatedCard = ({
  cardNumber,
  testMode,
  card,
  randomCard,
  correctSide,
  showRomaji,
  onSwiped,
  resetCount,
  recallNonce = 0,
  startSwipedDir = null,
  recallFromDir = null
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
        to: { ...toCard(cardNumber), delay: 0 },
        config: RECALL_SPRING_CONFIG
      }
    }
    return { ...toCard(cardNumber), from: fromCard() }
  })

  const hasSwipedRef = useRef(Boolean(startSwipedDir))
  const dragRef = useRef({ active: false, pointerId: null, startX: 0, samples: [] })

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
    if (hasSwipedRef.current) return
    if (e.pointerType === 'mouse' && e.button !== 0) return

    e.currentTarget.setPointerCapture(e.pointerId)
    const now = performance.now()
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      samples: [{ x: e.clientX, t: now }]
    }

    api.start({
      x: 0,
      rot: 0,
      scale: 1.1,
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

    api.start({
      x: xDelta,
      rot: xDelta / 100,
      scale: 1.1,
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
    const shouldSwipe = !cancelled && (isFastFlick || isFarDrag)

    if (shouldSwipe) {
      hasSwipedRef.current = true
      const dir = (isFastFlick && vx !== 0 ? vx : xDelta) < 0 ? -1 : 1
      onSwiped(cardNumber, dir === -1 ? 'left' : 'right', correctSide)

      api.start({
        x: (200 + window.innerWidth) * dir,
        rot: xDelta / 100 + dir * 10 * Math.max(speed, 0.5),
        scale: 1,
        delay: 0,
        config: { friction: 50, tension: 200 }
      })
    } else {
      api.start({
        x: 0,
        rot: 0,
        scale: 1,
        delay: 0,
        config: { friction: 50, tension: 500 }
      })
    }
  }

  useEffect(() => {
    if (resetCount === 0) return
    hasSwipedRef.current = false
    api.start(toCard(cardNumber))
  }, [resetCount, api, cardNumber])

  useEffect(() => {
    if (recallNonce === 0) return
    hasSwipedRef.current = false
    api.start({
      ...toCard(cardNumber),
      delay: 0,
      config: RECALL_SPRING_CONFIG
    })
  }, [recallNonce, api, cardNumber])

  return (
    <animated.div
      className="deck-card-wrapper"
      style={{
        willChange: 'transform',
        transform: to([springProps.x, springProps.y], (x, y) => `translate3d(${x}px,${y}px,0)`)
      }}>
      <animated.div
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
        <Card testMode={testMode} card={card} randomCard={randomCard} correctSide={correctSide} showRomaji={showRomaji} />
      </animated.div>
    </animated.div>
  )
}
