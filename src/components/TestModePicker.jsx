import testModes from '../helpers/TestModes'

export const TestModeStorageKey = 'testMode'

export const TestModePicker = ({ testMode, setTestMode }) => {
  const updateTestMode = (mode) => {
    localStorage.setItem(TestModeStorageKey, mode.id)
    setTestMode(mode)
  }

  return (
    <div className="player-menu player-menu-top" role="tablist" aria-label="Test mode">
      <div className="segmented-track">
        {testModes.map((mode) => {
          const isActive = testMode.id === mode.id
          return (
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`mode-tab-btn${isActive ? ' is-active' : ''}`}
              disabled={isActive}
              key={mode.id}
              onClick={() => updateTestMode(mode)}>
              {mode.title}
            </button>
          )
        })}
      </div>
    </div>
  )
}
