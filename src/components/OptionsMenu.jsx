export const RomajiVisibilityStorageKey = 'shouldShowRomaji'

export const OptionsMenu = ({ isVisible, showRomaji, toggleRomaji, onClose }) => {
  if (!isVisible) {
    return null
  }

  const onToggleRomaji = () => {
    const next = !showRomaji
    localStorage.setItem(RomajiVisibilityStorageKey, String(next))
    toggleRomaji(next)
  }

  return (
    <div className="options-menu" onClick={onClose}>
      <div className="options-menu-content" onClick={(e) => e.stopPropagation()}>
        <button onClick={onToggleRomaji}>{showRomaji ? 'Hide' : 'Show'} Romaji</button>
        <button className="options-close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}
