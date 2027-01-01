import { default as testModes } from '../helpers/TestModes'

export const TestModeStorageKey = 'testMode'

export const TestModePicker = ({ testMode, setTestMode }) => {
  const updateTestMode = (mode) => {
    localStorage.setItem(TestModeStorageKey, mode.id)
    setTestMode(mode)
  }

  return (
    <div className="player-menu">
      {testModes.map((mode) => (
        <button disabled={testMode.id === mode.id} key={mode.id} onClick={() => updateTestMode(mode)}>
          {mode.title}
        </button>
      ))}
    </div>
  )
}
