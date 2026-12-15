import { useState } from 'react'
import { MoonStar, ShieldCheck, Stars } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useSessionLimit } from '../../hooks/useSessionLimit.js'
import ParentGateModal from '../parents/ParentGateModal.jsx'
import { useNarration } from '../../hooks/useNarration.js'

export default function SessionGuard() {
  const { settings } = useApp()
  const { expired, release } = useSessionLimit(settings.sessionLimit)
  const [gateOpen, setGateOpen] = useState(false)

  useNarration(expired ? 'Uau! Você brincou bastante. Agora vamos descansar um pouquinho?' : '', {
    delay: 500,
    enabled: expired,
  })

  if (!expired) return null

  return (
    <>
      <div className="rest-overlay" role="dialog" aria-modal="true" aria-labelledby="rest-title">
        <div className="rest-overlay__sky" aria-hidden="true">
          <span className="rest-overlay__moon">🌙</span>
          <span className="rest-overlay__star">⭐</span>
          <span className="rest-overlay__star rest-overlay__star--2">✨</span>
          <span className="rest-overlay__star rest-overlay__star--3">🌟</span>
        </div>
        <div className="rest-overlay__card">
          <div className="rest-overlay__icon" aria-hidden="true">
            <MoonStar size={54} strokeWidth={1.8} />
          </div>
          <h2 id="rest-title" className="rest-overlay__title">
            Hora de descansar
          </h2>
          <p className="rest-overlay__text">
            Que brincadeira boa! Agora vamos esticar o corpo, beber água e voltar depois.
          </p>
          <div className="rest-overlay__stars">
            <Stars size={22} aria-hidden="true" />
            <span>Suas estrelinhas ficam guardadinhas.</span>
          </div>
          <button
            type="button"
            className="btn btn--primary rest-overlay__parent"
            onClick={() => setGateOpen(true)}
          >
            <ShieldCheck size={22} strokeWidth={2.6} aria-hidden="true" />
            Um adulto pode liberar mais tempo
          </button>
          <p className="rest-overlay__hint">
            Peça a um adulto para resolver a continha e liberar a próxima brincadeira.
          </p>
        </div>
      </div>
      <ParentGateModal
        open={gateOpen}
        onClose={() => setGateOpen(false)}
        onSuccess={() => {
          setGateOpen(false)
          release()
        }}
      />
    </>
  )
}
