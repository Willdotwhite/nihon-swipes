import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getBigNumber } from '../helpers/GetBigNumber'
import { AnimatedCard } from './AnimatedCard'
import { ALL_CORPUS, ALL_WORDS } from '../cards/corpus'
import { BLITZ_DURATION_SEC, computeSwipePoints, getMasteryLevel } from '../helpers/Gamification'
import { playTick } from '../helpers/SoundEffects'

const DECK_SIZE = 10
const ENDING_CHARS_EXCLUDED_IN_F2K = ['ま', 'ろ', 'や', 'ず', 'た', 'め', 'ぱ', 'ぬ']

function shuffle(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickIncorrectOption(card, distractorPool, testMode) {
  const baseCandidates = distractorPool.filter((c) => c.meaning !== card.meaning && c.getKanjiOrFurigana() !== card.getKanjiOrFurigana())
  const sameKind = baseCandidates.filter((c) => c.kind === card.kind)
  const preferredPool = sameKind.length > 0 ? sameKind : baseCandidates

  let finalPool = preferredPool
  if (testMode.id === 'furigana-to-kanji') {
    const f2kFiltered = preferredPool.filter(
      (c) => !ENDING_CHARS_EXCLUDED_IN_F2K.includes(c.furigana.slice(-1)) || c.furigana.slice(-1) === card.furigana.slice(-1)
    )
    if (f2kFiltered.length > 0) {
      finalPool = f2kFiltered
    }
  }

  if (finalPool.length === 0) {
    return card
  }

  return finalPool[Math.floor(Math.random() * finalPool.length)]
}

function getPool(testMode, wordType, selectedCategories) {
  const selectedSet = new Set(selectedCategories)
  const wordPool = ALL_WORDS[wordType.id].filter((word) => selectedSet.has(word.level))
  const commonPool = selectedSet.has('common-basic') ? ALL_WORDS['common-basic'] : []

  let cardData = [...wordPool, ...commonPool]
  if (testMode.kanjiRequired) {
    cardData = cardData.filter((word) => word.hasKanji())
  }
  return cardData
}

function drawCards(testMode, wordType, selectedCategories, isReviewMode, reviewList, count = DECK_SIZE) {
  if (isReviewMode) {
    if (reviewList.length === 0) return []
    const drawCount = Math.min(DECK_SIZE, reviewList.length)
    const distractorPool = testMode.kanjiRequired ? ALL_CORPUS.filter((w) => w.hasKanji()) : ALL_CORPUS
    const bag = shuffle(reviewList)
    const chosen = []
    for (let i = 0; i < drawCount; i++) {
      const card = bag[i]
      const correctSide = getBigNumber() % 2 === 0 ? 'left' : 'right'
      const randomCard = pickIncorrectOption(card, distractorPool, testMode)
      chosen.push({ idx: i, correct: card, incorrect: randomCard, side: correctSide })
    }
    return chosen
  }

  const cardData = getPool(testMode, wordType, selectedCategories)
  if (cardData.length === 0) {
    return []
  }

  const chosen = []
  let bag = shuffle(cardData)
  for (let i = 0; i < count; i++) {
    if (bag.length === 0) {
      bag = shuffle(cardData)
    }
    const card = bag.pop()
    const correctSide = getBigNumber() % 2 === 0 ? 'left' : 'right'
    const randomCard = pickIncorrectOption(card, cardData, testMode)
    chosen.push({ idx: i, correct: card, incorrect: randomCard, side: correctSide })
  }

  return chosen
}

function findTopUnswipedCard(cards, swipedSet) {
  for (let i = cards.length - 1; i >= 0; i--) {
    if (!swipedSet.has(cards[i].idx)) {
      return cards[i]
    }
  }
  return null
}

export const Deck = ({
  testMode,
  wordType,
  selectedCategories,
  showRomaji,
  isReviewMode,
  reviewList,
  gameMode = 'burst',
  isInputLocked = false,
  masteryMap = {},
  roundSummaryEnabled = true,
  soundEnabled = true,
  onActiveCardChange,
  onCanUndoChange,
  onHudStateChange,
  onCardSwiped,
  onUndoSwipe,
  onRoundComplete,
  undoActionRef,
  nextBurstActionRef,
  keyboardSwipeActionRef
}) => {
  const [cards, setCards] = useState([])
  const [deckKey, setDeckKey] = useState(0)
  const [resetCount, setResetCount] = useState(0)
  const [fastDeal, setFastDeal] = useState(false)
  const [recallNonces, setRecallNonces] = useState({})
  const [blitzLocked, setBlitzLocked] = useState(false)

  const cardsRef = useRef([])
  cardsRef.current = cards

  const streakRef = useRef(0)
  const bestRoundStreakRef = useRef(0)
  const roundResultsRef = useRef([])
  const blitzScoreRef = useRef(0)
  const blitzPhaseRef = useRef('ready') // 'ready' | 'running' | 'finished'
  const blitzTimeLeftRef = useRef(BLITZ_DURATION_SEC)
  const blitzEndTimeRef = useRef(0)
  const blitzIntervalRef = useRef(null)
  const lastTickSecondRef = useRef(null)

  const cardShownAtRef = useRef(performance.now())
  const swipedCardIndices = useRef(new Set())
  const swipedDirsRef = useRef(new Map())
  const undoStackRef = useRef([])
  const rolloverSnapshotRef = useRef(null)
  const deckResetTimerRef = useRef(null)
  const flashTimerRef = useRef(null)
  const swipeHandlersRef = useRef(new Map())

  const latestPropsRef = useRef({
    testMode,
    wordType,
    selectedCategories,
    isReviewMode,
    reviewList,
    gameMode,
    roundSummaryEnabled,
    soundEnabled,
    onCardSwiped,
    onUndoSwipe,
    onRoundComplete,
    onHudStateChange,
    onActiveCardChange
  })
  latestPropsRef.current = {
    testMode,
    wordType,
    selectedCategories,
    isReviewMode,
    reviewList,
    gameMode,
    roundSummaryEnabled,
    soundEnabled,
    onCardSwiped,
    onUndoSwipe,
    onRoundComplete,
    onHudStateChange,
    onActiveCardChange
  }

  const selectedCategoriesKey = [...selectedCategories].sort().join(',')
  const reviewListKey = reviewList.map((c) => c.getId()).join('|')

  const emitHudState = useCallback(() => {
    const { gameMode: gm, isReviewMode: rev, onHudStateChange: cb } = latestPropsRef.current
    cb?.({
      mode: rev ? 'burst' : gm,
      isReviewMode: rev,
      roundTotal: cardsRef.current.length || DECK_SIZE,
      roundResults: [...roundResultsRef.current],
      streak: streakRef.current,
      bestRoundStreak: bestRoundStreakRef.current,
      blitzPhase: blitzPhaseRef.current,
      blitzTimeLeft: blitzTimeLeftRef.current,
      blitzScore: blitzScoreRef.current
    })
  }, [])

  const syncCanUndo = useCallback(() => {
    const { gameMode: gm, isReviewMode: rev } = latestPropsRef.current
    const isBlitz = gm === 'blitz' && !rev
    const can = !isBlitz && (undoStackRef.current.length > 0 || rolloverSnapshotRef.current !== null)
    onCanUndoChange?.(can)
  }, [onCanUndoChange])

  const stopBlitzTimer = useCallback(() => {
    if (blitzIntervalRef.current) {
      clearInterval(blitzIntervalRef.current)
      blitzIntervalRef.current = null
    }
    lastTickSecondRef.current = null
  }, [])

  const clearPendingTimers = useCallback(() => {
    if (deckResetTimerRef.current) {
      clearTimeout(deckResetTimerRef.current)
      deckResetTimerRef.current = null
    }
  }, [])

  const finishBlitzRun = useCallback(() => {
    stopBlitzTimer()
    clearPendingTimers()
    blitzPhaseRef.current = 'finished'
    blitzTimeLeftRef.current = 0
    setBlitzLocked(true)
    emitHudState()

    const results = [...roundResultsRef.current]
    const correctCount = results.filter((r) => r.wasCorrect).length
    const quickCount = results.filter((r) => r.wasCorrect && r.isQuick).length
    const xpEarnedInRound = results.reduce((sum, r) => sum + (r.xpEarned || 0), 0)

    latestPropsRef.current.onRoundComplete?.({
      mode: 'blitz',
      isReviewMode: false,
      results,
      totalCount: results.length,
      correctCount,
      quickCount,
      bestStreak: bestRoundStreakRef.current,
      blitzScore: blitzScoreRef.current,
      xpEarnedInRound
    })
  }, [stopBlitzTimer, clearPendingTimers, emitHudState])

  const startBlitzTimer = useCallback(() => {
    stopBlitzTimer()
    blitzPhaseRef.current = 'running'
    blitzTimeLeftRef.current = BLITZ_DURATION_SEC
    blitzEndTimeRef.current = performance.now() + BLITZ_DURATION_SEC * 1000
    lastTickSecondRef.current = null

    blitzIntervalRef.current = setInterval(() => {
      const remainingMs = Math.max(0, blitzEndTimeRef.current - performance.now())
      const remainingSec = remainingMs / 1000
      blitzTimeLeftRef.current = remainingSec

      const ceilSec = Math.ceil(remainingSec)
      if (ceilSec <= 5 && ceilSec >= 1 && lastTickSecondRef.current !== ceilSec) {
        lastTickSecondRef.current = ceilSec
        playTick(latestPropsRef.current.soundEnabled, ceilSec <= 3)
      }

      emitHudState()

      if (remainingMs <= 0) {
        finishBlitzRun()
      }
    }, 100)
  }, [stopBlitzTimer, emitHudState, finishBlitzRun])

  const dealFreshDeck = useCallback(
    ({ preserveStreak = false, useFastDeal = false } = {}) => {
      clearPendingTimers()
      stopBlitzTimer()
      const { testMode: tm, wordType: wt, selectedCategories: cats, isReviewMode: rev, reviewList: rList } = latestPropsRef.current
      swipedCardIndices.current.clear()
      swipedDirsRef.current.clear()
      undoStackRef.current = []
      rolloverSnapshotRef.current = null
      roundResultsRef.current = []
      bestRoundStreakRef.current = 0
      blitzScoreRef.current = 0
      blitzPhaseRef.current = 'ready'
      blitzTimeLeftRef.current = BLITZ_DURATION_SEC
      setBlitzLocked(false)
      if (!preserveStreak) {
        streakRef.current = 0
      }

      const dealt = drawCards(tm, wt, cats, rev, rList)
      cardsRef.current = dealt
      cardShownAtRef.current = performance.now()
      setFastDeal(useFastDeal)
      setCards(dealt)
      setRecallNonces({})
      setDeckKey((k) => k + 1)
      setResetCount(0)
      latestPropsRef.current.onActiveCardChange?.(dealt[dealt.length - 1]?.correct ?? null)
      syncCanUndo()
      emitHudState()
    },
    [clearPendingTimers, stopBlitzTimer, syncCanUndo, emitHudState]
  )

  // Deal a fresh deck ONLY when switching deck source (Verbs / Adjectives / Review Mode) or Review list changes in Review Mode
  useLayoutEffect(() => {
    dealFreshDeck({ preserveStreak: false, useFastDeal: false })
    return () => {
      clearPendingTimers()
      stopBlitzTimer()
    }
  }, [wordType, isReviewMode, isReviewMode ? reviewListKey : ''])

  // Switching between Burst and 60s Blitz mode
  const prevGameModeRef = useRef(gameMode)
  useEffect(() => {
    if (prevGameModeRef.current === gameMode) return
    prevGameModeRef.current = gameMode

    clearPendingTimers()
    stopBlitzTimer()
    blitzPhaseRef.current = 'ready'
    blitzTimeLeftRef.current = BLITZ_DURATION_SEC
    blitzScoreRef.current = 0
    roundResultsRef.current = []
    bestRoundStreakRef.current = 0
    setBlitzLocked(false)

    if (gameMode === 'blitz') {
      streakRef.current = 0
    }

    // If the current deck already had swiped cards or is empty, deal a clean stack; otherwise keep current top card ready!
    if (swipedCardIndices.current.size > 0 || cardsRef.current.length === 0 || rolloverSnapshotRef.current !== null) {
      dealFreshDeck({ preserveStreak: false, useFastDeal: true })
    } else {
      undoStackRef.current = []
      rolloverSnapshotRef.current = null
      cardShownAtRef.current = performance.now()
      syncCanUndo()
      emitHudState()
    }
  }, [gameMode, clearPendingTimers, stopBlitzTimer, dealFreshDeck, syncCanUndo, emitHudState])

  // When top-bar level checkboxes change, NEVER re-deal or drop cards in from the top.
  // Keep the currently visible top card untouched and silently refresh hidden cards underneath it.
  const prevCategoriesKeyRef = useRef(selectedCategoriesKey)
  useEffect(() => {
    if (prevCategoriesKeyRef.current === selectedCategoriesKey) return
    prevCategoriesKeyRef.current = selectedCategoriesKey

    const { testMode: tm, wordType: wt, selectedCategories: cats, isReviewMode: rev } = latestPropsRef.current
    if (rev) return

    setCards((prevCards) => {
      if (prevCards.length === 0) return prevCards
      const topCard = findTopUnswipedCard(prevCards, swipedCardIndices.current)
      const topIdx = topCard ? topCard.idx : -1
      const hiddenIndices = prevCards
        .filter((item) => item.idx < topIdx && !swipedCardIndices.current.has(item.idx))
        .map((item) => item.idx)

      if (hiddenIndices.length === 0) return prevCards

      const replacements = drawCards(tm, wt, cats, false, [], hiddenIndices.length)
      if (replacements.length === 0) return prevCards

      const replacementByIdx = new Map()
      hiddenIndices.forEach((idx, i) => {
        replacementByIdx.set(idx, { ...replacements[i], idx })
      })

      return prevCards.map((item) => replacementByIdx.get(item.idx) ?? item)
    })
  }, [selectedCategoriesKey])

  const startNextBurst = useCallback(() => {
    const { gameMode: gm, isReviewMode: rev } = latestPropsRef.current
    const isBlitz = gm === 'blitz' && !rev
    dealFreshDeck({ preserveStreak: !isBlitz, useFastDeal: isBlitz })
  }, [dealFreshDeck])

  const handleUndo = useCallback(() => {
    const { gameMode: gm, isReviewMode: rev } = latestPropsRef.current
    if (gm === 'blitz' && !rev) return

    clearPendingTimers()

    const rootEl = document.getElementById('root')
    rootEl?.classList.remove('correct-flash', 'incorrect-flash')
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current)
      flashTimerRef.current = null
    }

    // In-place recall on the current deck (including canceling a pending 10th-card summary timer)
    if (undoStackRef.current.length > 0) {
      const last = undoStackRef.current.pop()
      swipedCardIndices.current.delete(last.cardNumber)
      swipedDirsRef.current.delete(last.cardNumber)
      streakRef.current = last.prevStreak
      bestRoundStreakRef.current = last.prevBestRoundStreak
      roundResultsRef.current = roundResultsRef.current.slice(0, last.prevRoundResultCount)
      cardShownAtRef.current = performance.now()

      setRecallNonces((prev) => ({
        ...prev,
        [last.cardNumber]: (prev[last.cardNumber] || 0) + 1
      }))

      latestPropsRef.current.onUndoSwipe?.({ progressDelta: last.progressDelta, roundBonusUndoDelta: null })

      const recalledCard = cardsRef.current.find((c) => c.idx === last.cardNumber)
      latestPropsRef.current.onActiveCardChange?.(recalledCard?.correct ?? null)
      syncCanUndo()
      emitHudState()
      return
    }

    // Recall across a completed 10th-card summary or Zen auto-rollover
    if (rolloverSnapshotRef.current) {
      const snap = rolloverSnapshotRef.current
      rolloverSnapshotRef.current = null

      const last = snap.undoStack.pop()
      const restoredSwiped = new Set(snap.swipedIndices)
      restoredSwiped.delete(last.cardNumber)

      const restoredDirs = new Map(snap.swipedDirs)
      const recalledDir = restoredDirs.get(last.cardNumber) ?? last.dir
      restoredDirs.delete(last.cardNumber)

      swipedCardIndices.current = restoredSwiped
      swipedDirsRef.current = restoredDirs
      undoStackRef.current = snap.undoStack
      streakRef.current = last.prevStreak
      bestRoundStreakRef.current = last.prevBestRoundStreak
      roundResultsRef.current = snap.roundResults.slice(0, last.prevRoundResultCount)
      cardShownAtRef.current = performance.now()

      latestPropsRef.current.onUndoSwipe?.({
        progressDelta: last.progressDelta,
        roundBonusUndoDelta: snap.roundBonusUndoDelta || null
      })

      if (!snap.hasRolledOver) {
        // Cards are still mounted offscreen behind the summary modal — recall the 10th card in place!
        setRecallNonces((prev) => ({
          ...prev,
          [last.cardNumber]: (prev[last.cardNumber] || 0) + 1
        }))
        const recalledCard = cardsRef.current.find((c) => c.idx === last.cardNumber)
        latestPropsRef.current.onActiveCardChange?.(recalledCard?.correct ?? null)
      } else {
        const restoredCards = snap.cards.map((item) => ({
          idx: item.idx,
          correct: item.correct,
          incorrect: item.incorrect,
          side: item.side,
          startSwipedDir: restoredSwiped.has(item.idx) ? (restoredDirs.get(item.idx) ?? 1) : null,
          recallFromDir: item.idx === last.cardNumber ? recalledDir : null
        }))

        cardsRef.current = restoredCards
        setCards(restoredCards)
        setRecallNonces({})
        setResetCount(0)
        setDeckKey((k) => k + 1)

        const recalledCard = restoredCards.find((c) => c.idx === last.cardNumber)
        latestPropsRef.current.onActiveCardChange?.(recalledCard?.correct ?? null)
      }

      syncCanUndo()
      emitHudState()
    }
  }, [clearPendingTimers, syncCanUndo, emitHudState])

  const registerSwipeHandler = useCallback((cardNumber, fn) => {
    if (fn) {
      swipeHandlersRef.current.set(cardNumber, fn)
    } else {
      swipeHandlersRef.current.delete(cardNumber)
    }
  }, [])

  const triggerKeyboardSwipe = useCallback((dirStr) => {
    const topCard = findTopUnswipedCard(cardsRef.current, swipedCardIndices.current)
    if (!topCard) return false
    const fn = swipeHandlersRef.current.get(topCard.idx)
    return fn ? fn(dirStr) : false
  }, [])

  useEffect(() => {
    if (undoActionRef) undoActionRef.current = handleUndo
  }, [undoActionRef, handleUndo])

  useEffect(() => {
    if (nextBurstActionRef) nextBurstActionRef.current = startNextBurst
  }, [nextBurstActionRef, startNextBurst])

  useEffect(() => {
    if (keyboardSwipeActionRef) keyboardSwipeActionRef.current = triggerKeyboardSwipe
  }, [keyboardSwipeActionRef, triggerKeyboardSwipe])

  const cardWasSwiped = (cardNumber, dir, correctSide) => {
    const {
      gameMode: gm,
      isReviewMode: rev,
      roundSummaryEnabled: summaryEnabled,
      onCardSwiped: recordSwipe,
      onRoundComplete: finishRound
    } = latestPropsRef.current
    const isBlitz = gm === 'blitz' && !rev

    if (isBlitz && blitzPhaseRef.current === 'finished') return
    if (isBlitz && blitzPhaseRef.current === 'ready') {
      startBlitzTimer()
    }

    const dirNum = dir === 'left' ? -1 : 1
    const wasCorrect = dir === correctSide
    const elapsedMs = Math.max(0, performance.now() - cardShownAtRef.current)
    const prevStreak = streakRef.current
    const prevBestRoundStreak = bestRoundStreakRef.current
    const prevRoundResultCount = roundResultsRef.current.length

    const newStreak = wasCorrect ? prevStreak + 1 : 0
    streakRef.current = newStreak
    if (newStreak > bestRoundStreakRef.current) {
      bestRoundStreakRef.current = newStreak
    }

    const { points, isQuick, combo } = wasCorrect
      ? computeSwipePoints(newStreak, elapsedMs)
      : { points: 0, isQuick: false, combo: { tier: 0, multiplier: 1, label: null, isFever: false } }

    if (isBlitz && wasCorrect) {
      blitzScoreRef.current += points
    }

    if (wasCorrect && newStreak > 0 && newStreak % 5 === 0) {
      window.navigator.vibrate?.(45)
    }

    const rootEl = document.getElementById('root')
    const classFlashName = wasCorrect ? 'correct-flash' : 'incorrect-flash'
    rootEl?.classList.remove('correct-flash', 'incorrect-flash')
    rootEl?.classList.add(classFlashName)
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
    flashTimerRef.current = setTimeout(() => {
      rootEl?.classList.remove(classFlashName)
      flashTimerRef.current = null
    }, 260)

    const swipedItem = cardsRef.current.find((c) => c.idx === cardNumber)
    const swipedCard = swipedItem?.correct

    const swipeOutcome = recordSwipe?.({
      card: swipedCard,
      wasCorrect,
      dir,
      prevStreak,
      newStreak,
      points,
      isQuick,
      combo,
      isBlitz
    })

    const totalXpFromSwipe = swipeOutcome?.xpGained ?? points
    roundResultsRef.current.push({
      card: swipedCard,
      wasCorrect,
      points,
      xpEarned: totalXpFromSwipe,
      isQuick,
      elapsedMs
    })

    swipedCardIndices.current.add(cardNumber)
    swipedDirsRef.current.set(cardNumber, dirNum)

    if (!isBlitz) {
      undoStackRef.current.push({
        cardNumber,
        dir: dirNum,
        prevStreak,
        prevBestRoundStreak,
        prevRoundResultCount,
        progressDelta: swipeOutcome?.progressDelta ?? null
      })
      rolloverSnapshotRef.current = null
    }

    syncCanUndo()
    emitHudState()

    // Check if current 10-card stack is emptied
    if (swipedCardIndices.current.size >= cardsRef.current.length) {
      latestPropsRef.current.onActiveCardChange?.(null)
      clearPendingTimers()

      if (isBlitz) {
        // Blitz mode: seamlessly refill 10 more cards while the 60s clock keeps running!
        deckResetTimerRef.current = setTimeout(() => {
          deckResetTimerRef.current = null
          if (blitzPhaseRef.current !== 'running') return
          swipedCardIndices.current.clear()
          swipedDirsRef.current.clear()
          const { testMode: tm, wordType: wt, selectedCategories: cats } = latestPropsRef.current
          const nextCards = drawCards(tm, wt, cats, false, [])
          cardsRef.current = nextCards
          cardShownAtRef.current = performance.now()
          setFastDeal(true)
          setCards(nextCards)
          setRecallNonces({})
          setResetCount((c) => c + 1)
          latestPropsRef.current.onActiveCardChange?.(nextCards[nextCards.length - 1]?.correct ?? null)
        }, 200)
        return
      }

      // Burst / Review mode: wait briefly for the last card to glide offscreen, then finish the burst
      deckResetTimerRef.current = setTimeout(() => {
        deckResetTimerRef.current = null

        const results = [...roundResultsRef.current]
        const correctCount = results.filter((r) => r.wasCorrect).length
        const quickCount = results.filter((r) => r.wasCorrect && r.isQuick).length
        const xpEarnedInRound = results.reduce((sum, r) => sum + (r.xpEarned || 0), 0)

        const roundOutcome = finishRound?.({
          mode: 'burst',
          isReviewMode: rev,
          results,
          totalCount: results.length,
          correctCount,
          quickCount,
          bestStreak: bestRoundStreakRef.current,
          xpEarnedInRound
        })

        const snapshot = {
          cards: cardsRef.current.map(({ idx, correct, incorrect, side }) => ({ idx, correct, incorrect, side })),
          swipedIndices: new Set(swipedCardIndices.current),
          swipedDirs: new Map(swipedDirsRef.current),
          undoStack: [...undoStackRef.current],
          roundResults: results,
          roundBonusUndoDelta: roundOutcome?.roundBonusUndoDelta ?? null,
          hasRolledOver: !summaryEnabled
        }

        rolloverSnapshotRef.current = snapshot
        undoStackRef.current = []

        if (!summaryEnabled) {
          // Zen endless mode: deal next burst automatically while preserving rollover Undo!
          swipedCardIndices.current.clear()
          swipedDirsRef.current.clear()
          roundResultsRef.current = []
          bestRoundStreakRef.current = 0

          const { testMode: tm, wordType: wt, selectedCategories: cats, isReviewMode: isRev, reviewList: rList } = latestPropsRef.current
          const nextCards = drawCards(tm, wt, cats, isRev, rList)
          cardsRef.current = nextCards
          cardShownAtRef.current = performance.now()
          setFastDeal(false)
          setCards(nextCards)
          setRecallNonces({})
          setResetCount((c) => c + 1)
          latestPropsRef.current.onActiveCardChange?.(nextCards[nextCards.length - 1]?.correct ?? null)
          emitHudState()
        }

        syncCanUndo()
      }, 360)
    } else {
      cardShownAtRef.current = performance.now()
      const nextTop = findTopUnswipedCard(cardsRef.current, swipedCardIndices.current)
      latestPropsRef.current.onActiveCardChange?.(nextTop?.correct ?? null)
    }
  }

  return cards.map((i) => (
    <AnimatedCard
      key={`${deckKey}-${i.idx}`}
      cardNumber={i.idx}
      testMode={testMode}
      card={i.correct}
      randomCard={i.incorrect}
      correctSide={i.side}
      showRomaji={showRomaji}
      masteryLevel={getMasteryLevel(masteryMap[i.correct.getId()])}
      onSwiped={cardWasSwiped}
      resetCount={resetCount}
      fastDeal={fastDeal}
      isInputLocked={isInputLocked || blitzLocked}
      recallNonce={recallNonces[i.idx] || 0}
      startSwipedDir={i.startSwipedDir || null}
      recallFromDir={i.recallFromDir || null}
      registerSwipeHandler={registerSwipeHandler}
    />
  ))
}
