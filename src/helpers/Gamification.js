export const ProgressStorageKey = 'nihonSwipesProgress_v1'
export const RoundSummaryPrefStorageKey = 'roundSummaryEnabled'

export const QUICK_ANSWER_MS = 2400
export const BLITZ_DURATION_SEC = 60
export const DAILY_GOAL_OPTIONS = [10, 20, 30, 50]

export const DOJO_RANKS = [
  { level: 1, jp: '入門', romaji: 'Nyūmon', title: 'Initiate', minXp: 0 },
  { level: 2, jp: '見習い', romaji: 'Minarai', title: 'Apprentice', minXp: 120 },
  { level: 3, jp: '初段', romaji: 'Shodan', title: '1st Dan', minXp: 300 },
  { level: 4, jp: '二段', romaji: 'Nidan', title: '2nd Dan', minXp: 600 },
  { level: 5, jp: '中伝', romaji: 'Chūden', title: 'Adept', minXp: 1050 },
  { level: 6, jp: '達人', romaji: 'Tatsujin', title: 'Expert', minXp: 1650 },
  { level: 7, jp: '師範', romaji: 'Shihan', title: 'Master', minXp: 2500 },
  { level: 8, jp: '剣豪', romaji: 'Kengō', title: 'Blade Master', minXp: 3700 },
  { level: 9, jp: '名人', romaji: 'Meijin', title: 'Grandmaster', minXp: 5300 },
  { level: 10, jp: '言語神', romaji: 'Gengoshin', title: 'Word Sage', minXp: 7500 }
]

export const BADGES = [
  { id: 'first-burst', icon: '🎌', title: 'First Burst', desc: 'Complete your first 10-card burst' },
  { id: 'flawless', icon: '極', title: 'Flawless', desc: 'Score 100% on a full burst' },
  { id: 'streak-10', icon: '🔥', title: 'On Fire', desc: 'Reach a 10-card streak' },
  { id: 'streak-20', icon: '⚡', title: 'Fever Pitch', desc: 'Reach a 20-card streak' },
  { id: 'quick-draw', icon: '💨', title: 'Quick Draw', desc: 'Hit 5 fast answers in one burst' },
  { id: 'blitz-250', icon: '⏱', title: 'Blitz Runner', desc: 'Score 250+ in 60s Blitz' },
  { id: 'blitz-600', icon: '🏆', title: 'Blitz Ace', desc: 'Score 600+ in 60s Blitz' },
  { id: 'master-10', icon: '🌸', title: 'Collector', desc: 'Master 10 unique words' },
  { id: 'master-50', icon: '⛩', title: 'Dojo Scholar', desc: 'Master 50 unique words' },
  { id: 'daily-goal', icon: '☀', title: 'Daily Habit', desc: 'Complete your daily burst goal' }
]

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getYesterdayDateKey(date = new Date()) {
  const prev = new Date(date)
  prev.setDate(prev.getDate() - 1)
  return getLocalDateKey(prev)
}

export function getComboTier(streak) {
  if (streak >= 12) return { tier: 4, multiplier: 4, label: 'SUPER ×4', shortLabel: '×4', isFever: true }
  if (streak >= 8) return { tier: 3, multiplier: 3, label: 'FEVER ×3', shortLabel: '×3', isFever: true }
  if (streak >= 5) return { tier: 2, multiplier: 2, label: '×2', shortLabel: '×2', isFever: false }
  if (streak >= 3) return { tier: 1, multiplier: 1.5, label: '×1.5', shortLabel: '×1.5', isFever: false }
  return { tier: 0, multiplier: 1, label: null, shortLabel: null, isFever: false }
}

export function computeSwipePoints(newStreak, elapsedMs) {
  const combo = getComboTier(newStreak)
  const isQuick = typeof elapsedMs === 'number' && elapsedMs > 0 && elapsedMs <= QUICK_ANSWER_MS
  const base = 10 + (isQuick ? 5 : 0)
  const points = Math.round(base * combo.multiplier)
  return { points, isQuick, combo }
}

export function getRankInfo(xp) {
  const safeXp = Math.max(0, xp || 0)
  let current = DOJO_RANKS[0]
  let next = DOJO_RANKS[1]

  for (let i = DOJO_RANKS.length - 1; i >= 0; i--) {
    if (safeXp >= DOJO_RANKS[i].minXp) {
      current = DOJO_RANKS[i]
      next = DOJO_RANKS[i + 1] || null
      break
    }
  }

  if (!next) {
    const overflowStep = 2500
    const extraLevels = Math.floor((safeXp - current.minXp) / overflowStep)
    const level = current.level + extraLevels
    const currentFloor = current.minXp + extraLevels * overflowStep
    const nextFloor = currentFloor + overflowStep
    return {
      ...current,
      level,
      xpIntoLevel: safeXp - currentFloor,
      xpForNextLevel: overflowStep,
      progressRatio: Math.min(1, (safeXp - currentFloor) / overflowStep),
      nextRank: { ...current, level: level + 1, minXp: nextFloor }
    }
  }

  const span = next.minXp - current.minXp
  return {
    ...current,
    xpIntoLevel: safeXp - current.minXp,
    xpForNextLevel: span,
    progressRatio: Math.min(1, (safeXp - current.minXp) / span),
    nextRank: next
  }
}

export function getBurstGrade(correctCount, totalCount) {
  const accuracy = totalCount > 0 ? correctCount / totalCount : 0
  if (accuracy >= 1 && totalCount > 0) {
    return { grade: 'S', stamp: '極', label: 'Flawless!', tone: 'gold' }
  }
  if (accuracy >= 0.9) {
    return { grade: 'A', stamp: '優', label: 'Excellent!', tone: 'emerald' }
  }
  if (accuracy >= 0.7) {
    return { grade: 'B', stamp: '良', label: 'Nice Work!', tone: 'sky' }
  }
  return { grade: 'C', stamp: '可', label: 'Keep Going!', tone: 'amber' }
}

export function getBlitzGrade(score) {
  if (score >= 600) {
    return { grade: 'S', stamp: '極', label: 'Blitz Legend!', tone: 'gold' }
  }
  if (score >= 350) {
    return { grade: 'A', stamp: '優', label: 'Lightning Fast!', tone: 'emerald' }
  }
  if (score >= 150) {
    return { grade: 'B', stamp: '良', label: 'Solid Sprint!', tone: 'sky' }
  }
  return { grade: 'C', stamp: '可', label: 'Good Warm-Up!', tone: 'amber' }
}

export function getMasteryLevel(entry) {
  if (!entry || !entry.c) return 0
  if (entry.c >= 3 && entry.c > (entry.w || 0)) return 3
  if (entry.c >= 2) return 2
  return 1
}

export function countMasteredWords(masteryMap) {
  if (!masteryMap) return 0
  let count = 0
  for (const key of Object.keys(masteryMap)) {
    if (getMasteryLevel(masteryMap[key]) >= 3) count += 1
  }
  return count
}

export function createInitialProgress() {
  return {
    xp: 0,
    totalSwipes: 0,
    totalCorrect: 0,
    burstsCompleted: 0,
    bestStreak: 0,
    bestBlitzScore: 0,
    dailyGoal: 20,
    todayDate: getLocalDateKey(),
    todayCount: 0,
    todayGoalAwarded: false,
    dailyStreak: 0,
    bestDailyStreak: 0,
    lastGoalMetDate: null,
    badges: [],
    mastery: {}
  }
}

export function normalizeDailyProgress(progress) {
  const today = getLocalDateKey()
  const yesterday = getYesterdayDateKey()
  let next = progress

  if (progress.todayDate !== today) {
    next = {
      ...next,
      todayDate: today,
      todayCount: 0,
      todayGoalAwarded: false
    }
  }

  if (next.lastGoalMetDate && next.lastGoalMetDate !== today && next.lastGoalMetDate !== yesterday && next.dailyStreak > 0) {
    next = {
      ...next,
      dailyStreak: 0
    }
  }

  return next
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(ProgressStorageKey)
    if (!raw) return createInitialProgress()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createInitialProgress()
    return normalizeDailyProgress({
      ...createInitialProgress(),
      ...parsed,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      mastery: parsed.mastery && typeof parsed.mastery === 'object' ? parsed.mastery : {}
    })
  } catch {
    return createInitialProgress()
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(ProgressStorageKey, JSON.stringify(progress))
  } catch {
    // ignore quota errors
  }
}

export function loadRoundSummaryEnabled() {
  try {
    const raw = localStorage.getItem(RoundSummaryPrefStorageKey)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

export function saveRoundSummaryEnabled(enabled) {
  try {
    localStorage.setItem(RoundSummaryPrefStorageKey, String(Boolean(enabled)))
  } catch {
    // ignore
  }
}

/**
 * Applies a single swipe to persistent progress and returns:
 * { nextProgress, delta, unlockedBadges, dailyGoalJustCompleted, leveledUp, newRank }
 */
export function applySwipeToProgress(prevProgress, { cardId, wasCorrect, xpEarned, newStreak }) {
  const base = normalizeDailyProgress(prevProgress)
  const prevRank = getRankInfo(base.xp)
  const prevEntry = base.mastery[cardId] ? { ...base.mastery[cardId] } : null

  const nextEntry = {
    c: (prevEntry?.c || 0) + (wasCorrect ? 1 : 0),
    w: (prevEntry?.w || 0) + (wasCorrect ? 0 : 1)
  }

  const nextMastery = {
    ...base.mastery,
    [cardId]: nextEntry
  }

  const nextTodayCount = base.todayCount + 1
  let nextDailyGoalAwarded = base.todayGoalAwarded
  let nextDailyStreak = base.dailyStreak
  let nextBestDailyStreak = base.bestDailyStreak
  let nextLastGoalMetDate = base.lastGoalMetDate
  let dailyBonusXp = 0
  let dailyGoalJustCompleted = false

  if (!base.todayGoalAwarded && nextTodayCount >= base.dailyGoal) {
    dailyGoalJustCompleted = true
    nextDailyGoalAwarded = true
    dailyBonusXp = 25
    const today = base.todayDate
    const yesterday = getYesterdayDateKey()
    if (base.lastGoalMetDate === yesterday) {
      nextDailyStreak = base.dailyStreak + 1
    } else if (base.lastGoalMetDate === today) {
      nextDailyStreak = Math.max(1, base.dailyStreak)
    } else {
      nextDailyStreak = 1
    }
    nextLastGoalMetDate = today
    nextBestDailyStreak = Math.max(base.bestDailyStreak, nextDailyStreak)
  }

  const nextXp = base.xp + xpEarned + dailyBonusXp
  const nextBestStreak = Math.max(base.bestStreak, newStreak)

  const badgeSet = new Set(base.badges)
  const unlockedBadges = []
  const maybeUnlock = (badgeId) => {
    if (!badgeSet.has(badgeId)) {
      badgeSet.add(badgeId)
      const def = BADGES.find((b) => b.id === badgeId)
      if (def) unlockedBadges.push(def)
    }
  }

  if (newStreak >= 10) maybeUnlock('streak-10')
  if (newStreak >= 20) maybeUnlock('streak-20')
  if (dailyGoalJustCompleted) maybeUnlock('daily-goal')

  const masteredCount = countMasteredWords(nextMastery)
  if (masteredCount >= 10) maybeUnlock('master-10')
  if (masteredCount >= 50) maybeUnlock('master-50')

  const nextProgress = {
    ...base,
    xp: nextXp,
    totalSwipes: base.totalSwipes + 1,
    totalCorrect: base.totalCorrect + (wasCorrect ? 1 : 0),
    bestStreak: nextBestStreak,
    todayCount: nextTodayCount,
    todayGoalAwarded: nextDailyGoalAwarded,
    dailyStreak: nextDailyStreak,
    bestDailyStreak: nextBestDailyStreak,
    lastGoalMetDate: nextLastGoalMetDate,
    badges: Array.from(badgeSet),
    mastery: nextMastery
  }

  const nextRank = getRankInfo(nextXp)
  const leveledUp = nextRank.level > prevRank.level

  const delta = {
    cardId,
    wasCorrect,
    xpEarned: xpEarned + dailyBonusXp,
    prevEntry,
    prevBestStreak: base.bestStreak,
    prevTodayCount: base.todayCount,
    prevTodayGoalAwarded: base.todayGoalAwarded,
    prevDailyStreak: base.dailyStreak,
    prevBestDailyStreak: base.bestDailyStreak,
    prevLastGoalMetDate: base.lastGoalMetDate
  }

  return {
    nextProgress,
    delta,
    unlockedBadges,
    dailyGoalJustCompleted,
    dailyBonusXp,
    leveledUp,
    newRank: nextRank
  }
}

/**
 * Reverts a single swipe delta on Undo so players cannot farm XP and accuracy remains exact.
 */
export function revertSwipeFromProgress(prevProgress, delta) {
  if (!delta) return prevProgress
  const nextMastery = { ...prevProgress.mastery }
  if (delta.prevEntry) {
    nextMastery[delta.cardId] = delta.prevEntry
  } else {
    delete nextMastery[delta.cardId]
  }

  return {
    ...prevProgress,
    xp: Math.max(0, prevProgress.xp - (delta.xpEarned || 0)),
    totalSwipes: Math.max(0, prevProgress.totalSwipes - 1),
    totalCorrect: Math.max(0, prevProgress.totalCorrect - (delta.wasCorrect ? 1 : 0)),
    bestStreak: delta.prevBestStreak ?? prevProgress.bestStreak,
    todayCount: delta.prevTodayCount ?? Math.max(0, prevProgress.todayCount - 1),
    todayGoalAwarded: delta.prevTodayGoalAwarded ?? prevProgress.todayGoalAwarded,
    dailyStreak: delta.prevDailyStreak ?? prevProgress.dailyStreak,
    bestDailyStreak: delta.prevBestDailyStreak ?? prevProgress.bestDailyStreak,
    lastGoalMetDate: delta.prevLastGoalMetDate ?? prevProgress.lastGoalMetDate,
    mastery: nextMastery
  }
}

/**
 * Applies round completion bonus XP, burst counts, Blitz high score, and round badges.
 */
export function applyRoundCompleteToProgress(prevProgress, { mode, totalCount, correctCount, quickCount, blitzScore = 0 }) {
  const base = normalizeDailyProgress(prevProgress)
  const prevRank = getRankInfo(base.xp)
  let bonusXp = 0

  if (mode === 'burst') {
    if (totalCount >= 5) bonusXp += 20
    if (totalCount >= 5 && correctCount === totalCount) bonusXp += 50
  } else if (mode === 'blitz') {
    if (totalCount >= 5) bonusXp += 25
  }

  const badgeSet = new Set(base.badges)
  const unlockedBadges = []
  const maybeUnlock = (badgeId) => {
    if (!badgeSet.has(badgeId)) {
      badgeSet.add(badgeId)
      const def = BADGES.find((b) => b.id === badgeId)
      if (def) unlockedBadges.push(def)
    }
  }

  if (mode === 'burst' && totalCount >= 5) {
    maybeUnlock('first-burst')
    if (correctCount === totalCount) maybeUnlock('flawless')
    if (quickCount >= 5) maybeUnlock('quick-draw')
  }

  let isNewBlitzBest = false
  let nextBestBlitzScore = base.bestBlitzScore
  if (mode === 'blitz') {
    if (blitzScore > base.bestBlitzScore && blitzScore > 0) {
      isNewBlitzBest = true
      nextBestBlitzScore = blitzScore
    }
    if (blitzScore >= 250) maybeUnlock('blitz-250')
    if (blitzScore >= 600) maybeUnlock('blitz-600')
  }

  const nextXp = base.xp + bonusXp
  const nextRank = getRankInfo(nextXp)

  const nextProgress = {
    ...base,
    xp: nextXp,
    burstsCompleted: mode === 'burst' ? base.burstsCompleted + 1 : base.burstsCompleted,
    bestBlitzScore: nextBestBlitzScore,
    badges: Array.from(badgeSet)
  }

  return {
    nextProgress,
    bonusXp,
    isNewBlitzBest,
    unlockedBadges,
    leveledUp: nextRank.level > prevRank.level,
    newRank: nextRank,
    roundBonusUndoDelta: { bonusXp, prevBurstsCompleted: base.burstsCompleted }
  }
}

export function revertRoundBonusFromProgress(prevProgress, roundBonusUndoDelta) {
  if (!roundBonusUndoDelta) return prevProgress
  return {
    ...prevProgress,
    xp: Math.max(0, prevProgress.xp - (roundBonusUndoDelta.bonusXp || 0)),
    burstsCompleted: roundBonusUndoDelta.prevBurstsCompleted ?? prevProgress.burstsCompleted
  }
}
