import { useCallback, useEffect, useRef, useState } from 'react'
import { Deck } from './components/Deck'
import { TestModePicker, TestModeStorageKey } from './components/TestModePicker'
import { WordTypePicker, WordTypeStorageKey } from './components/WordTypePicker'
import { LevelPicker } from './components/LevelPicker'
import { OptionsMenu, RomajiVisibilityStorageKey } from './components/OptionsMenu'
import { ReviewMenu } from './components/ReviewMenu'
import { GameHud } from './components/GameHud'
import { FeedbackOverlay } from './components/FeedbackOverlay'
import { RoundSummaryModal } from './components/RoundSummaryModal'
import { StatsModal } from './components/StatsModal'

import testModes from './helpers/TestModes'
import wordTypes from './helpers/WordTypes'
import { loadSelectedCategories } from './helpers/LevelCategories'
import { loadReviewList, saveReviewList } from './helpers/ReviewList'
import {
  BLITZ_DURATION_SEC,
  applyRoundCompleteToProgress,
  applySwipeToProgress,
  createInitialProgress,
  getBurstGrade,
  getComboTier,
  loadProgress,
  loadRoundSummaryEnabled,
  revertRoundBonusFromProgress,
  revertSwipeFromProgress,
  saveProgress,
  saveRoundSummaryEnabled
} from './helpers/Gamification'
import {
  loadSoundEnabled,
  playBadgeUnlock,
  playBlitzEnd,
  playCorrect,
  playFever,
  playIncorrect,
  playLevelUp,
  playRoundComplete,
  playUndo,
  saveSoundEnabled
} from './helpers/SoundEffects'

function makeSparks(dir, isFever) {
  const count = isFever ? 12 : 7
  const baseAngle = dir === 'left' ? Math.PI : 0
  const sparks = []
  for (let i = 0; i < count; i++) {
    const spread = (Math.random() - 0.5) * 1.75
    const angle = baseAngle + spread
    const dist = 46 + Math.random() * (isFever ? 105 : 68)
    sparks.push({
      id: i,
      tx: Math.round(Math.cos(angle) * dist),
      ty: Math.round(Math.sin(angle) * dist - 14),
      rot: Math.round(Math.random() * 180),
      size: isFever ? 4 + Math.round(Math.random() * 3) : 3 + Math.round(Math.random() * 3),
      kind: isFever && i % 3 === 0 ? 'ivory' : i % 2 === 0 ? 'gold' : 'jade'
    })
  }
  return sparks
}

export const Main = () => {
  const startingTestModeId = localStorage.getItem(TestModeStorageKey) || testModes[0].id
  const [testMode, setTestMode] = useState(testModes.find((mode) => mode.id === startingTestModeId) || testModes[0])

  const startingWordTypeId = localStorage.getItem(WordTypeStorageKey) || wordTypes[0].id
  const [wordType, setWordType] = useState(wordTypes.find((type) => type.id === startingWordTypeId) || wordTypes[0])

  const [selectedCategories, setSelectedCategories] = useState(loadSelectedCategories)
  const [optionsVisible, toggleOptionsBar] = useState(false)
  const [reviewMenuVisible, setReviewMenuVisible] = useState(false)
  const [statsVisible, setStatsVisible] = useState(false)
  const [showRomaji, toggleRomaji] = useState(localStorage.getItem(RomajiVisibilityStorageKey) === 'true')

  const [soundEnabled, setSoundEnabled] = useState(loadSoundEnabled)
  const soundEnabledRef = useRef(soundEnabled)
  soundEnabledRef.current = soundEnabled

  const [roundSummaryEnabled, setRoundSummaryEnabled] = useState(loadRoundSummaryEnabled)
  const roundSummaryEnabledRef = useRef(roundSummaryEnabled)
  roundSummaryEnabledRef.current = roundSummaryEnabled

  const [progress, setProgress] = useState(loadProgress)
  const progressRef = useRef(progress)
  progressRef.current = progress

  const [gameMode, setGameMode] = useState('burst') // 'burst' | 'blitz'
  const [reviewList, setReviewList] = useState(loadReviewList)
  const [isReviewMode, setIsReviewMode] = useState(false)
  const [activeCard, setActiveCard] = useState(null)
  const [canUndo, setCanUndo] = useState(false)
  const [hasSwipedOnce, setHasSwipedOnce] = useState(() => loadProgress().totalSwipes > 0)

  const [hudState, setHudState] = useState({
    mode: 'burst',
    isReviewMode: false,
    roundTotal: 10,
    roundResults: [],
    streak: 0,
    bestRoundStreak: 0,
    blitzPhase: 'ready',
    blitzTimeLeft: BLITZ_DURATION_SEC,
    blitzScore: 0
  })

  const [roundSummary, setRoundSummary] = useState(null)
  const [popups, setPopups] = useState([])
  const [particles, setParticles] = useState([])
  const [bannerToast, setBannerToast] = useState(null)
  const [missedToast, setMissedToast] = useState(null)

  const undoActionRef = useRef(null)
  const nextBurstActionRef = useRef(null)
  const keyboardSwipeActionRef = useRef(null)
  const effectIdRef = useRef(0)
  const missedTimerRef = useRef(null)
  const bannerTimerRef = useRef(null)

  const activeCardId = activeCard?.getId() ?? null
  const isActiveCardSaved = activeCardId !== null && reviewList.some((c) => c.getId() === activeCardId)
  const isMissedSaved = missedToast?.card ? reviewList.some((c) => c.getId() === missedToast.card.getId()) : false

  const isAnyModalOpen = optionsVisible || reviewMenuVisible || statsVisible || roundSummary !== null
  const isBlitzMode = !isReviewMode && gameMode === 'blitz'

  // Sync Fever background glow tiers on #root cleanly
  useEffect(() => {
    const rootEl = document.getElementById('root')
    if (!rootEl) return
    const { tier } = getComboTier(hudState.streak)
    rootEl.classList.remove('fever-tier-1', 'fever-tier-2', 'fever-tier-3', 'fever-tier-4')
    if (tier >= 1) {
      rootEl.classList.add(`fever-tier-${tier}`)
    }
  }, [hudState.streak])

  useEffect(() => {
    if (isReviewMode && reviewList.length === 0) {
      setIsReviewMode(false)
    }
  }, [isReviewMode, reviewList.length])

  const showBanner = useCallback((toast) => {
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current)
    const id = ++effectIdRef.current
    setBannerToast({ id, ...toast })
    bannerTimerRef.current = setTimeout(() => {
      setBannerToast((curr) => (curr?.id === id ? null : curr))
      bannerTimerRef.current = null
    }, 2800)
  }, [])

  const spawnPopup = useCallback(({ text, sub, tone, dir }) => {
    const id = ++effectIdRef.current
    setPopups((prev) => [...prev.slice(-4), { id, text, sub, tone, dir }])
    setTimeout(() => {
      setPopups((prev) => prev.filter((p) => p.id !== id))
    }, 880)
  }, [])

  const spawnParticles = useCallback((dir, isFever) => {
    const id = ++effectIdRef.current
    const sparks = makeSparks(dir, isFever)
    setParticles((prev) => [...prev.slice(-2), { id, dir, sparks }])
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id))
    }, 720)
  }, [])

  const updateReviewList = useCallback((updater) => {
    setReviewList((prev) => {
      const next = updater(prev)
      saveReviewList(next)
      return next
    })
  }, [])

  const handleToggleSaveCard = useCallback(
    (card) => {
      if (!card) return
      const id = card.getId()
      updateReviewList((prev) => {
        const exists = prev.some((c) => c.getId() === id)
        return exists ? prev.filter((c) => c.getId() !== id) : [card, ...prev]
      })
    },
    [updateReviewList]
  )

  const handleSaveAllMissed = useCallback(
    (cards) => {
      if (!cards || cards.length === 0) return
      updateReviewList((prev) => {
        const existing = new Set(prev.map((c) => c.getId()))
        const additions = cards.filter((c) => !existing.has(c.getId()))
        return additions.length > 0 ? [...additions, ...prev] : prev
      })
    },
    [updateReviewList]
  )

  const handleToggleSaveActiveCard = useCallback(() => {
    if (!activeCard) return
    handleToggleSaveCard(activeCard)
  }, [activeCard, handleToggleSaveCard])

  const handleRemoveReviewCard = (card) => {
    const id = card.getId()
    updateReviewList((prev) => prev.filter((c) => c.getId() !== id))
  }

  const handleClearReviewList = () => {
    updateReviewList(() => [])
  }

  const handleStartReviewMode = () => {
    if (reviewList.length === 0) return
    setRoundSummary(null)
    setGameMode('burst')
    setIsReviewMode(true)
    setReviewMenuVisible(false)
  }

  const handleExitReviewMode = () => {
    setRoundSummary(null)
    setIsReviewMode(false)
    setReviewMenuVisible(false)
  }

  const handleSelectGameMode = (mode) => {
    setRoundSummary(null)
    setMissedToast(null)
    if (mode === 'blitz' && isReviewMode) {
      setIsReviewMode(false)
    }
    setGameMode(mode)
  }

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev
      saveSoundEnabled(next)
      return next
    })
  }

  const handleToggleRoundSummary = () => {
    setRoundSummaryEnabled((prev) => {
      const next = !prev
      saveRoundSummaryEnabled(next)
      return next
    })
  }

  const handleChangeDailyGoal = (goal) => {
    setProgress((prev) => {
      const next = { ...prev, dailyGoal: goal }
      progressRef.current = next
      saveProgress(next)
      return next
    })
  }

  const handleResetProgress = () => {
    const fresh = createInitialProgress()
    progressRef.current = fresh
    saveProgress(fresh)
    setProgress(fresh)
    setRoundSummary(null)
  }

  const handleUndo = useCallback(() => {
    undoActionRef.current?.()
  }, [])

  const handleNextBurst = useCallback(() => {
    setRoundSummary(null)
    setMissedToast(null)
    nextBurstActionRef.current?.()
  }, [])

  const handleCardSwiped = useCallback(
    ({ card, wasCorrect, dir, prevStreak, newStreak, points, isQuick, combo, isBlitz }) => {
      setHasSwipedOnce(true)
      if (missedTimerRef.current) {
        clearTimeout(missedTimerRef.current)
        missedTimerRef.current = null
      }
      setMissedToast(null)

      if (!card) return { progressDelta: null, xpGained: 0 }

      const soundOn = soundEnabledRef.current
      const outcome = applySwipeToProgress(progressRef.current, {
        cardId: card.getId(),
        wasCorrect,
        xpEarned: points,
        newStreak
      })

      progressRef.current = outcome.nextProgress
      saveProgress(outcome.nextProgress)
      setProgress(outcome.nextProgress)

      if (wasCorrect) {
        if (newStreak === 8 && prevStreak < 8) {
          playFever(soundOn)
        } else {
          playCorrect(soundOn, newStreak, isQuick)
        }
        spawnParticles(dir, combo.isFever)

        let sub = null
        if (newStreak === 8) sub = 'FEVER ×3'
        else if (newStreak === 12) sub = 'SOVEREIGN ×4'
        else if (isQuick && combo.label) sub = `SWIFT · ${combo.label}`
        else if (isQuick) sub = 'SWIFT'
        else if (combo.label) sub = combo.label

        spawnPopup({
          text: `+${points}`,
          sub,
          tone: combo.isFever ? 'fever' : isQuick ? 'gold' : 'correct',
          dir
        })
      } else {
        playIncorrect(soundOn)
        spawnPopup({
          text: prevStreak >= 3 ? `${prevStreak} streak broken` : 'Miss',
          sub: null,
          tone: 'wrong',
          dir
        })

        // Show non-blocking micro-learning toast with the correct meaning + 1-tap Review save
        const toastId = ++effectIdRef.current
        setMissedToast({ id: toastId, card })
        missedTimerRef.current = setTimeout(
          () => {
            setMissedToast((curr) => (curr?.id === toastId ? null : curr))
            missedTimerRef.current = null
          },
          isBlitz ? 1400 : 2800
        )
      }

      // Celebratory notifications (level up, daily goal, or newly unlocked seal)
      if (outcome.leveledUp) {
        playLevelUp(soundOn)
        showBanner({
          stamp: outcome.newRank.jp.slice(0, 1),
          title: `Rank Ascended · Lv.${outcome.newRank.level} ${outcome.newRank.jp}`,
          subtitle: outcome.newRank.title,
          tone: 'gold'
        })
      } else if (outcome.dailyGoalJustCompleted) {
        playBadgeUnlock(soundOn)
        showBanner({
          kind: 'daily',
          title: 'Daily Goal Complete · +25 XP',
          subtitle: `${outcome.nextProgress.dailyStreak} day streak`,
          tone: 'emerald'
        })
      } else if (outcome.unlockedBadges.length > 0) {
        const badge = outcome.unlockedBadges[0]
        playBadgeUnlock(soundOn)
        showBanner({
          badgeId: badge.id,
          title: `Seal Earned · ${badge.title}`,
          subtitle: badge.desc,
          tone: 'gold'
        })
      }

      return {
        progressDelta: outcome.delta,
        xpGained: points + outcome.dailyBonusXp
      }
    },
    [spawnParticles, spawnPopup, showBanner]
  )

  const handleUndoSwipe = useCallback(({ progressDelta, roundBonusUndoDelta }) => {
    playUndo(soundEnabledRef.current)
    setRoundSummary(null)
    if (missedTimerRef.current) {
      clearTimeout(missedTimerRef.current)
      missedTimerRef.current = null
    }
    setMissedToast(null)

    let next = progressRef.current
    if (roundBonusUndoDelta) {
      next = revertRoundBonusFromProgress(next, roundBonusUndoDelta)
    }
    if (progressDelta) {
      next = revertSwipeFromProgress(next, progressDelta)
    }
    progressRef.current = next
    saveProgress(next)
    setProgress(next)
  }, [])

  const handleRoundComplete = useCallback(
    (payload) => {
      const soundOn = soundEnabledRef.current
      const outcome = applyRoundCompleteToProgress(progressRef.current, {
        mode: payload.mode,
        totalCount: payload.totalCount,
        correctCount: payload.correctCount,
        quickCount: payload.quickCount,
        blitzScore: payload.blitzScore || 0
      })

      progressRef.current = outcome.nextProgress
      saveProgress(outcome.nextProgress)
      setProgress(outcome.nextProgress)

      if (payload.mode === 'blitz') {
        playBlitzEnd(soundOn)
      } else {
        const gradeInfo = getBurstGrade(payload.correctCount, payload.totalCount)
        if (outcome.leveledUp) {
          playLevelUp(soundOn)
        } else {
          playRoundComplete(soundOn, gradeInfo.grade)
        }
      }

      if (outcome.unlockedBadges.length > 0) {
        const badge = outcome.unlockedBadges[0]
        showBanner({
          badgeId: badge.id,
          title: `Seal Earned · ${badge.title}`,
          subtitle: badge.desc,
          tone: 'gold'
        })
      }

      if (payload.mode === 'blitz' || roundSummaryEnabledRef.current) {
        if (missedTimerRef.current) {
          clearTimeout(missedTimerRef.current)
          missedTimerRef.current = null
        }
        setMissedToast(null)
        setRoundSummary({
          ...payload,
          bonusXp: outcome.bonusXp,
          isNewBlitzBest: outcome.isNewBlitzBest,
          leveledUp: outcome.leveledUp
        })
      } else {
        const gradeInfo = getBurstGrade(payload.correctCount, payload.totalCount)
        showBanner({
          stamp: gradeInfo.stamp,
          title: `Burst Complete · ${payload.correctCount}/${payload.totalCount}`,
          subtitle: `+${payload.xpEarnedInRound + outcome.bonusXp} XP`,
          tone: 'gold'
        })
      }

      return { roundBonusUndoDelta: outcome.roundBonusUndoDelta }
    },
    [showBanner]
  )

  // Global keyboard controls (← / → swipe, S save, Ctrl/Cmd+Z undo, Enter/Space next burst, Esc close)
  useEffect(() => {
    const onKeyDown = (e) => {
      const targetTag = e.target?.tagName
      const isTextInput = targetTag === 'INPUT' && e.target?.type !== 'checkbox'

      if (e.key === 'Escape') {
        if (statsVisible) {
          setStatsVisible(false)
        } else if (optionsVisible) {
          toggleOptionsBar(false)
        } else if (reviewMenuVisible) {
          setReviewMenuVisible(false)
        } else if (roundSummary) {
          handleNextBurst()
        }
        return
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (!canUndo || reviewMenuVisible || optionsVisible || statsVisible) return
        e.preventDefault()
        handleUndo()
        return
      }

      if (roundSummary) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleNextBurst()
        }
        return
      }

      if (isAnyModalOpen || isTextInput || e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault()
        keyboardSwipeActionRef.current?.('left')
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault()
        keyboardSwipeActionRef.current?.('right')
      } else if (e.key.toLowerCase() === 's') {
        e.preventDefault()
        handleToggleSaveActiveCard()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    canUndo,
    handleUndo,
    handleNextBurst,
    handleToggleSaveActiveCard,
    isAnyModalOpen,
    reviewMenuVisible,
    optionsVisible,
    statsVisible,
    roundSummary
  ])

  return (
    <>
      <TestModePicker testMode={testMode} setTestMode={setTestMode} />
      <LevelPicker selectedCategories={selectedCategories} setSelectedCategories={setSelectedCategories} />
      <GameHud
        gameMode={gameMode}
        isReviewMode={isReviewMode}
        onSelectGameMode={handleSelectGameMode}
        hudState={hudState}
        progress={progress}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenStats={() => setStatsVisible(true)}
      />

      <Deck
        testMode={testMode}
        wordType={wordType}
        selectedCategories={selectedCategories}
        showRomaji={showRomaji}
        isReviewMode={isReviewMode}
        reviewList={reviewList}
        gameMode={gameMode}
        isInputLocked={isAnyModalOpen}
        masteryMap={progress.mastery}
        roundSummaryEnabled={roundSummaryEnabled}
        soundEnabled={soundEnabled}
        onActiveCardChange={setActiveCard}
        onCanUndoChange={setCanUndo}
        onHudStateChange={setHudState}
        onCardSwiped={handleCardSwiped}
        onUndoSwipe={handleUndoSwipe}
        onRoundComplete={handleRoundComplete}
        undoActionRef={undoActionRef}
        nextBurstActionRef={nextBurstActionRef}
        keyboardSwipeActionRef={keyboardSwipeActionRef}
      />

      <FeedbackOverlay
        popups={popups}
        particles={particles}
        bannerToast={bannerToast}
        missedToast={missedToast}
        isMissedSaved={isMissedSaved}
        onSaveMissedCard={handleToggleSaveCard}
        showFirstSwipeHint={!hasSwipedOnce && !isAnyModalOpen}
        isBlitzReady={isBlitzMode && hudState.blitzPhase === 'ready' && !isAnyModalOpen}
      />

      <WordTypePicker
        wordType={wordType}
        setWordType={setWordType}
        isReviewMode={isReviewMode}
        onExitReviewMode={() => setIsReviewMode(false)}
        canUndo={canUndo}
        isBlitzMode={isBlitzMode}
        onUndo={handleUndo}
        isActiveCardSaved={isActiveCardSaved}
        canSaveActiveCard={activeCard !== null}
        onToggleSaveActiveCard={handleToggleSaveActiveCard}
        reviewCount={reviewList.length}
        onOpenReviewMenu={() => setReviewMenuVisible(true)}
        toggleOptionsBar={() => toggleOptionsBar((visible) => !visible)}
      />

      <RoundSummaryModal
        summary={roundSummary}
        progress={progress}
        reviewList={reviewList}
        onNextBurst={handleNextBurst}
        onUndoLast={canUndo && roundSummary?.mode !== 'blitz' ? handleUndo : null}
        onSaveCard={handleToggleSaveCard}
        onSaveAllMissed={handleSaveAllMissed}
      />

      <StatsModal
        isVisible={statsVisible}
        progress={progress}
        onChangeDailyGoal={handleChangeDailyGoal}
        onClose={() => setStatsVisible(false)}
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

      <OptionsMenu
        isVisible={optionsVisible}
        showRomaji={showRomaji}
        toggleRomaji={toggleRomaji}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        roundSummaryEnabled={roundSummaryEnabled}
        onToggleRoundSummary={handleToggleRoundSummary}
        onOpenStats={() => setStatsVisible(true)}
        onResetProgress={handleResetProgress}
        onClose={() => toggleOptionsBar(false)}
      />
    </>
  )
}
