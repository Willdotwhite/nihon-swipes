import { LEVEL_CATEGORIES, LevelCategoriesStorageKey } from '../helpers/LevelCategories'

export const LevelPicker = ({ selectedCategories, setSelectedCategories }) => {
  const toggleCategory = (categoryId) => {
    setSelectedCategories((prev) => {
      const isSelected = prev.includes(categoryId)
      if (isSelected && prev.length === 1) {
        return prev
      }
      const next = isSelected ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
      localStorage.setItem(LevelCategoriesStorageKey, JSON.stringify(next))
      return next
    })
  }

  return (
    <div className="level-picker" role="group" aria-label="JLPT levels and categories">
      {LEVEL_CATEGORIES.map((category) => {
        const checked = selectedCategories.includes(category.id)
        const isLastSelected = checked && selectedCategories.length === 1

        return (
          <label
            key={category.id}
            className={`level-chip${checked ? ' is-checked' : ''}${isLastSelected ? ' is-locked' : ''}`}
            title={isLastSelected ? 'At least one category must stay selected' : undefined}>
            <input type="checkbox" checked={checked} aria-disabled={isLastSelected} onChange={() => toggleCategory(category.id)} />
            <span>{category.title}</span>
          </label>
        )
      })}
    </div>
  )
}
