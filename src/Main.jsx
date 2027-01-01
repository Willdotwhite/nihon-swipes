import { useCallback, useEffect, useRef, useState } from 'react'
import { Deck } from './components/Deck'
import { TestModePicker, TestModeStorageKey } from './components/TestModePicker'
import { WordTypePicker, WordTypeStorageKey } from './components/WordTypePicker'
import { LevelPicker } from './components/LevelPicker'
import { OptionsMenu, RomajiVisibilityStorageKey } from './components/OptionsMenu'
import { ReviewMenu } from './components/ReviewMenu'

import { default as testModes } from './helpers/TestModes'
import { default as wordTypes } from './helpers/WordTypes'
import { loadSelectedCategories } from './helpers/LevelCategories'
import { loadReviewList, saveReviewList } from './helpers/ReviewList'

export const Main = () => {
  const startingTestModeId = localStorage.getItem(TestModeStorageKey) || testModes[0].id
  const [testMode, setTestMode] = useState(testModes.find((mode) => mode.id === startingTestModeId) || testModes[0])

  const startingWordTypeId = localStorage.getItem(WordTypeStorageKey) || wordTypes[0].id
  const [wordType, setWordType] = useState(wordTypes.find((type) => type.id === startingWordTypeId) || wordTypes[0])

  const [selectedCategories, setSelectedCategories] = useState(loadSelectedCategories)
  const [optionsVisible, toggleOptionsBar] = useState(false)
  const [reviewMenuVisible, setReviewMenuVisible] = useState(false)
  const [showRomaji, toggleRomaji] = useState(localStorage.getItem(RomajiVisibilityStorageKey) === 'true')

  const [reviewList, setReviewList] = useState(loadReviewList)
  const [isReviewMode, setIsReviewMode] = useState(false)
  const [activeCard, setActiveCard] = useState(null)
  const [canUndo, setCanUndo] = useState(false)
  const undoActionRef = useRef(null)

  const activeCardId = activeCard?.getId() ?? null
  const isActiveCardSaved = activeCardId !== null && reviewList.some((c) => c.getId() === activeCardId)

  useEffect(() => {
    if (isReviewMode && reviewList.length === 0) {
      setIsReviewMode(false)
    }
  }, [isReviewMode, reviewList.length])

  const handleUndo = useCallback(() => {
    undoActionRef.current?.()
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (!canUndo || reviewMenuVisible || optionsVisible) return
        e.preventDefault()
        handleUndo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canUndo, handleUndo, reviewMenuVisible, optionsVisible])

  const updateReviewList = useCallback((updater) => {
    setReviewList((prev) => {
      const next = updater(prev)
      saveReviewList(next)
      return next
    })
  }, [])

  const handleToggleSaveActiveCard = () => {
    if (!activeCard) return
    const id = activeCard.getId()
    updateReviewList((prev) => {
      const exists = prev.some((c) => c.getId() === id)
      return exists ? prev.filter((c) => c.getId() !== id) : [activeCard, ...prev]
    })
  }

  const handleRemoveReviewCard = (card) => {
    const id = card.getId()
    updateReviewList((prev) => prev.filter((c) => c.getId() !== id))
  }

  const handleClearReviewList = () => {
    updateReviewList(() => [])
  }

  const handleStartReviewMode = () => {
    if (reviewList.length === 0) return
    setIsReviewMode(true)
    setReviewMenuVisible(false)
  }

  const handleExitReviewMode = () => {
    setIsReviewMode(false)
    setReviewMenuVisible(false)
  }

  return (
    <>
      <TestModePicker testMode={testMode} setTestMode={setTestMode} />
      <LevelPicker selectedCategories={selectedCategories} setSelectedCategories={setSelectedCategories} />
      <Deck
        testMode={testMode}
        wordType={wordType}
        selectedCategories={selectedCategories}
        showRomaji={showRomaji}
        isReviewMode={isReviewMode}
        reviewList={reviewList}
        onActiveCardChange={setActiveCard}
        onCanUndoChange={setCanUndo}
        undoActionRef={undoActionRef}
      />
      <WordTypePicker
        wordType={wordType}
        setWordType={setWordType}
        isReviewMode={isReviewMode}
        onExitReviewMode={() => setIsReviewMode(false)}
        canUndo={canUndo}
        onUndo={handleUndo}
        isActiveCardSaved={isActiveCardSaved}
        canSaveActiveCard={activeCard !== null}
        onToggleSaveActiveCard={handleToggleSaveActiveCard}
        reviewCount={reviewList.length}
        onOpenReviewMenu={() => setReviewMenuVisible(true)}
        toggleOptionsBar={() => toggleOptionsBar((visible) => !visible)}
      />
      <ReviewMenu
        isVisible={reviewMenuVisible}
        reviewList={reviewList}
        isReviewMode={isReviewMode}
        onStartReviewMode={handleStartReviewMode}
        onExitReviewMode={handleExitReviewMode}
        onRemoveCard={handleRemoveReviewCard}
        onClearAll={handleClearReviewList}
        onClose={() => setReviewMenuVisible(false)}
      />
      <OptionsMenu isVisible={optionsVisible} showRomaji={showRomaji} toggleRomaji={toggleRomaji} onClose={() => toggleOptionsBar(false)} />
    </>
  )
}
