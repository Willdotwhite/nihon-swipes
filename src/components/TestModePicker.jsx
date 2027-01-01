import testModes from '../helpers/TestModes'
import { IconKamon } from './Icons'

export const TestModeStorageKey = 'testMode'

export const TestModePicker = ({ testMode, setTestMode }) => {
  const updateTestMode = (mode) => {
    localStorage.setItem(TestModeStorageKey, mode.id)
    setTestMode(mode)
  }

  return (
    <header className="imperial-header">
      <div className="imperial-brand" aria-hidden="true">
        <IconKamon size={14} className="imperial-brand-crest" />
        <span className="imperial-brand-jp">日本</span>
        <span className="imperial-brand-en">SWIPES</span>
      </div>

      <nav className="mode-tabs" role="tablist" aria-label="Test mode">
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
      </nav>

      <div className="imperial-header-spacer" aria-hidden="true" />
    </header>
  )
}
