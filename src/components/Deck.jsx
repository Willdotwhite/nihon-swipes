import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { getBigNumber } from '../helpers/GetBigNumber'
import { AnimatedCard } from './AnimatedCard'
import { CardItem } from '../cards/CardItem'
import { default as adjectives } from '../cards/adjectives'
import { default as verbs } from '../cards/verbs'
import { default as commonBasic } from '../cards/commonBasic'

const initialScoreState = { score: 0 }

function reducer(state, action) {
  switch (action.type) {
    case 'inc':
      return { score: state.score + 1 }
    case 'reset':
      return { score: 0 }
    case 'set':
      return { score: action.score }
    default:
      throw new Error()
  }
}

const DECK_SIZE = 10
const ENDING_CHARS_EXCLUDED_IN_F2K = ['ま', 'ろ', 'や', 'ず', 'た', 'め', 'ぱ', 'ぬ']

const ALL_WORDS = {
  adjectives: CardItem.fromArray(adjectives),
  verbs: CardItem.fromArray(verbs),
  'common-basic': CardItem.fromArray(commonBasic)
}

const ALL_CORPUS = [...ALL_WORDS.verbs, ...ALL_WORDS.adjectives, ...ALL_WORDS['common-basic']]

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
  onActiveCardChange,
  onCanUndoChange,
  undoActionRef
}) => {
  const [score, updateScore] = useReducer(reducer, initialScoreState)
  const [cards, setCards] = useState([])
  const [deckKey, setDeckKey] = useState(0)
  const [resetCount, setResetCount] = useState(0)
  const [recallNonces, setRecallNonces] = useState({})

  const cardsRef = useRef([])
  cardsRef.current = cards
  const scoreRef = useRef(0)
  scoreRef.current = score.score

  const swipedCardIndices = useRef(new Set())
  const swipedDirsRef = useRef(new Map())
  const undoStackRef = useRef([])
  const rolloverSnapshotRef = useRef(null)
  const deckResetTimerRef = useRef(null)
  const flashTimerRef = useRef(null)

  const latestSettingsRef = useRef({ testMode, wordType, selectedCategories, isReviewMode, reviewList })
  latestSettingsRef.current = { testMode, wordType, selectedCategories, isReviewMode, reviewList }

  const selectedCategoriesKey = [...selectedCategories].sort().join(',')
  const reviewListKey = reviewList.map((c) => c.getId()).join('|')

  const syncCanUndo = useCallback(() => {
    onCanUndoChange?.(undoStackRef.current.length > 0 || rolloverSnapshotRef.current !== null)
  }, [onCanUndoChange])

  const clearPendingTimers = useCallback(() => {
    if (deckResetTimerRef.current) {
      clearTimeout(deckResetTimerRef.current)
      deckResetTimerRef.current = null
    }
  }, [])

  // Deal a fresh deck ONLY when switching deck source (Verbs / Adjectives / Review Mode) or Review list changes in Review Mode
  useLayoutEffect(() => {
    clearPendingTimers()
    const { testMode: tm, wordType: wt, selectedCategories: cats, isReviewMode: rev, reviewList: rList } = latestSettingsRef.current
    swipedCardIndices.current.clear()
    swipedDirsRef.current.clear()
    undoStackRef.current = []
    rolloverSnapshotRef.current = null
    const dealt = drawCards(tm, wt, cats, rev, rList)
    setCards(dealt)
    setRecallNonces({})
    setDeckKey((k) => k + 1)
    setResetCount(0)
    onActiveCardChange?.(dealt[dealt.length - 1]?.correct ?? null)
    syncCanUndo()
    return clearPendingTimers
  }, [wordType, isReviewMode, isReviewMode ? reviewListKey : ''])

  // When top-bar level checkboxes change, NEVER re-deal or drop cards in from the top.
  // Keep the currently visible top card untouched and silently refresh hidden cards underneath it.
  const prevCategoriesKeyRef = useRef(selectedCategoriesKey)
  useEffect(() => {
    if (prevCategoriesKeyRef.current === selectedCategoriesKey) return
    prevCategoriesKeyRef.current = selectedCategoriesKey

    const { testMode: tm, wordType: wt, selectedCategories: cats, isReviewMode: rev } = latestSettingsRef.current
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

  const handleUndo = useCallback(() => {
    clearPendingTimers()

    const rootEl = document.getElementById('root')
    rootEl?.classList.remove('correct-flash', 'incorrect-flash')
    if (flashTimerRef.current) {
      clearTimeout(flashTimerRef.current)
      flashTimerRef.current = null
    }

    // In-place recall on the current deck (including canceling a pending 10th-card rollover)
    if (undoStackRef.current.length > 0) {
      const last = undoStackRef.current.pop()
      swipedCardIndices.current.delete(last.cardNumber)
      swipedDirsRef.current.delete(last.cardNumber)
      updateScore({ type: 'set', score: last.prevScore })

      setRecallNonces((prev) => ({
        ...prev,
        [last.cardNumber]: (prev[last.cardNumber] || 0) + 1
      }))

      const recalledCard = cardsRef.current.find((c) => c.idx === last.cardNumber)
      onActiveCardChange?.(recalledCard?.correct ?? null)
      syncCanUndo()
      return
    }

    // Recall across a completed 10th-card deck rollover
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
      updateScore({ type: 'set', score: last.prevScore })

      const restoredCards = snap.cards.map((item) => ({
        idx: item.idx,
        correct: item.correct,
        incorrect: item.incorrect,
        side: item.side,
        startSwipedDir: restoredSwiped.has(item.idx) ? (restoredDirs.get(item.idx) ?? 1) : null,
        recallFromDir: item.idx === last.cardNumber ? recalledDir : null
      }))

      setCards(restoredCards)
      setRecallNonces({})
      setResetCount(0)
      setDeckKey((k) => k + 1)

      const recalledCard = restoredCards.find((c) => c.idx === last.cardNumber)
      onActiveCardChange?.(recalledCard?.correct ?? null)
      syncCanUndo()
    }
  }, [clearPendingTimers, onActiveCardChange, syncCanUndo])

  useEffect(() => {
    if (undoActionRef) {
      undoActionRef.current = handleUndo
    }
  }, [undoActionRef, handleUndo])

  const cardWasSwiped = (cardNumber, dir, correctSide) => {
    const dirNum = dir === 'left' ? -1 : 1
    const wasCorrect = dir === correctSide
    const prevScore = scoreRef.current
    wasCorrect ? updateScore({ type: 'inc' }) : updateScore({ type: 'reset' })

    if (prevScore > 0 && prevScore % 5 === 0) {
      window.navigator.vibrate?.(50)
    }

    const rootEl = document.getElementById('root')
    const classFlashName = wasCorrect ? 'correct-flash' : 'incorrect-flash'
    rootEl?.classList.remove('correct-flash', 'incorrect-flash')
    rootEl?.classList.add(classFlashName)
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
    flashTimerRef.current = setTimeout(() => {
      rootEl?.classList.remove(classFlashName)
      flashTimerRef.current = null
    }, 300)

    swipedCardIndices.current.add(cardNumber)
    swipedDirsRef.current.set(cardNumber, dirNum)
    undoStackRef.current.push({ cardNumber, dir: dirNum, prevScore })
    rolloverSnapshotRef.current = null
    syncCanUndo()

    // If all cards swiped, wait for the final card to finish flying offscreen before dealing the next deck
    if (swipedCardIndices.current.size >= cardsRef.current.length) {
      onActiveCardChange?.(null)
      clearPendingTimers()
      deckResetTimerRef.current = setTimeout(() => {
        deckResetTimerRef.current = null
        rolloverSnapshotRef.current = {
          cards: cardsRef.current.map(({ idx, correct, incorrect, side }) => ({ idx, correct, incorrect, side })),
          swipedIndices: new Set(swipedCardIndices.current),
          swipedDirs: new Map(swipedDirsRef.current),
          undoStack: [...undoStackRef.current]
        }

        swipedCardIndices.current.clear()
        swipedDirsRef.current.clear()
        undoStackRef.current = []

        const { testMode: tm, wordType: wt, selectedCategories: cats, isReviewMode: rev, reviewList: rList } = latestSettingsRef.current
        const nextCards = drawCards(tm, wt, cats, rev, rList)
        setCards(nextCards)
        setRecallNonces({})
        setResetCount((c) => c + 1)
        onActiveCardChange?.(nextCards[nextCards.length - 1]?.correct ?? null)
        syncCanUndo()
      }, 600)
    } else {
      const nextTop = findTopUnswipedCard(cardsRef.current, swipedCardIndices.current)
      onActiveCardChange?.(nextTop?.correct ?? null)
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
      onSwiped={cardWasSwiped}
      resetCount={resetCount}
      recallNonce={recallNonces[i.idx] || 0}
      startSwipedDir={i.startSwipedDir || null}
      recallFromDir={i.recallFromDir || null}
    />
  ))
}
