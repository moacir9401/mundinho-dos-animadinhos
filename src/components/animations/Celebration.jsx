import { RotateCcw, LayoutGrid } from 'lucide-react'
import Confetti from '../animations/Confetti.jsx'
import { useNarration } from '../../hooks/useNarration.js'

export default function Celebration({
  open = false,
  emoji = '🌟',
  title = 'Você conseguiu!',
  message = 'Muito bem, Samuel!',
  stars = 3,
  replayLabel = 'Brincar de novo',
  exitLabel = 'Outros mundinhos',
  onReplay,
  onExit,
  seed = 7,
}) {
  useNarration(open ? 'Muito bem, Samuel! Você conseguiu! Olha quantas estrelinhas!' : '', {
    delay: 300,
    enabled: open,
  })

  if (!open) return null

  return (
    <div className="celebration" role="dialog" aria-modal="true" aria-labelledby="celebration-title">
      <Confetti seed={seed} count={34} />
      <div className="celebration__card">
        <div className="celebration__stars" aria-hidden="true">
          {Array.from({ length: stars }, (_, index) => (
            <span key={index} className="celebration__star" style={{ animationDelay: `${index * 0.14}s` }}>
              ⭐
            </span>
          ))}
        </div>
        <div className="celebration__emoji" aria-hidden="true">
          {emoji}
        </div>
        <h2 id="celebration-title" className="celebration__title">
          {title}
        </h2>
        <p className="celebration__message">{message}</p>
        <div className="celebration__actions">
          {onReplay ? (
            <button type="button" className="btn btn--primary btn--big btn--block" onClick={onReplay}>
              <RotateCcw size={26} strokeWidth={2.6} aria-hidden="true" />
              {replayLabel}
            </button>
          ) : null}
          {onExit ? (
            <button type="button" className="btn btn--soft btn--big btn--block" onClick={onExit}>
              <LayoutGrid size={25} strokeWidth={2.6} aria-hidden="true" />
              {exitLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
