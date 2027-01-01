export const LevelCategoriesStorageKey = 'selectedCategories'

export const LEVEL_CATEGORIES = [
  { id: 'common-basic', title: 'Common (Basic)', isJlpt: false },
  { id: 'N5', title: 'N5', isJlpt: true },
  { id: 'N4', title: 'N4', isJlpt: true },
  { id: 'N3', title: 'N3', isJlpt: true },
  { id: 'N2', title: 'N2', isJlpt: true },
  { id: 'N1', title: 'N1', isJlpt: true }
]

export const DEFAULT_SELECTED_CATEGORIES = ['common-basic', 'N5']

export function getCategoryLabel(id) {
  return LEVEL_CATEGORIES.find((cat) => cat.id === id)?.title ?? id
}

export function loadSelectedCategories() {
  try {
    const raw = localStorage.getItem(LevelCategoriesStorageKey)
    if (!raw) return DEFAULT_SELECTED_CATEGORIES
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_SELECTED_CATEGORIES
    const validIds = new Set(LEVEL_CATEGORIES.map((c) => c.id))
    const filtered = parsed.filter((id) => validIds.has(id))
    return filtered.length > 0 ? filtered : DEFAULT_SELECTED_CATEGORIES
  } catch {
    return DEFAULT_SELECTED_CATEGORIES
  }
}
