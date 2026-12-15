import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import StarCounter from '../common/StarCounter.jsx'
import AudioToggle from '../common/AudioToggle.jsx'
import ControllerHints from '../common/ControllerHints.jsx'
import { useApp } from '../../app/AppProvider.jsx'
import { useGamepad } from '../../hooks/useGamepad.js'

export default function TopBar({
  title,
  emoji,
  backTo = '/mundos',
  backLabel = 'Voltar',
  showStars = true,
  showAudio = true,
  onBack,
}) {
  const navigate = useNavigate()
  const { progress } = useApp()
  const handleBack = onBack ?? (() => navigate(backTo))
  const { isNavigating, gamepadIndex } = useGamepad({
    onBack: handleBack,
  })

  return (
    <>
      <header className="topbar" aria-roledescription="toolbar">
        <div className="topbar__left">
          <button
            type="button"
            className="topbar__back"
            onClick={handleBack}
            aria-label={backLabel}
            title={backLabel}
          >
            <ArrowLeft size={28} strokeWidth={2.8} aria-hidden="true" />
          </button>
          {(title || emoji) && (
            <div className="topbar__title">
              {emoji && (
                <span className="topbar__emoji" aria-hidden="true">
                  {emoji}
                </span>
              )}
              {title && <span className="topbar__text">{title}</span>}
            </div>
          )}
        </div>
        <div className="topbar__right">
          {showStars && <StarCounter stars={progress.stars} />}
          {showAudio && <AudioToggle />}
        </div>
      </header>
      <ControllerHints isNavigating={isNavigating} visible={gamepadIndex >= 0} />
    </>
  )
}