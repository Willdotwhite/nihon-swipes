import { CardItem } from '../cards/CardItem'

export const ReviewListStorageKey = 'reviewList'

export function loadReviewList() {
  try {
    const raw = localStorage.getItem(ReviewListStorageKey)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => item && item.furigana && item.meaning).map((item) => new CardItem(item))
  } catch {
    return []
  }
}

export function saveReviewList(cards) {
  localStorage.setItem(ReviewListStorageKey, JSON.stringify(cards.map((card) => card.toJSON())))
}
