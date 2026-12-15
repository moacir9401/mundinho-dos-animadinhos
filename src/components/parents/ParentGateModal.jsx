import { useEffect, useMemo, useRef, useState } from 'react'
import { X, ShieldCheck } from 'lucide-react'
import { randomInt, shuffle } from '../../utils/random.js'

function makeChallenge() {
  const a = randomInt(3, 8)
  const b = randomInt(2, 7)
  const answer = a + b
  const wrongs = new Set()
  while (wrongs.size < 2) {
    const candidate = answer + randomInt(1, 4) * (Math.random() < 0.5 ? -1 : 1)
    if (candidate > 0 && candidate !== answer) wrongs.add(candidate)
  }
  return {
    question: `Quanto é ${a} + ${b}?`,
    answer,
    options: shuffle([answer, ...wrongs]),
  }
}

export default function ParentGateModal({ open = false, onClose, onSuccess }) {
  const [challenge, setChallenge] = useState(makeChallenge)
  const [wrong, setWrong] = useState(false)
  const closeRef = useRef(null)

  useEffect(() => {
    if (open) {
      setChallenge(makeChallenge())
      setWrong(false)
      window.setTimeout(() => closeRef.current?.focus(), 60)
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const choose = (value) => {
    if (value === challenge.answer) {
      onSuccess?.()
    } else {
      setWrong(true)
      window.setTimeout(() => setWrong(false), 500)
    }
  }

  const options = useMemo(
    () =>
      challenge.options.map((value) => ({
        value,
        correct: value === challenge.answer,
      })),
    [challenge],
  )

  if (!open) return null

  return (
    <div className="parent-modal" role="dialog" aria-modal="true" aria-labelledby="parent-gate-title">
      <div className="parent-modal__backdrop" onClick={onClose} aria-hidden="true" />
      <div className={`parent-modal__card ${wrong ? 'anim-shake' : ''}`}>
        <button type="button" className="parent-modal__close" onClick={onClose} ref={closeRef} aria-label="Fechar">
          <X size={24} strokeWidth={2.6} />
        </button>
        <div className="parent-modal__badge">
          <ShieldCheck size={28} strokeWidth={2.2} aria-hidden="true" />
        </div>
        <p className="parent-modal__eyebrow">Área dos adultos</p>
        <h2 id="parent-gate-title" className="parent-modal__title">
          Só para gente grande
        </h2>
        <p className="parent-modal__text">Resolva a continha para continuar.</p>
        <p className="parent-modal__question">{challenge.question}</p>
        <div className="parent-modal__options">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className="parent-modal__option"
              onClick={() => choose(option.value)}
              aria-label={`Resposta ${option.value}`}
            >
              {option.value}
            </button>
          ))}
        </div>
        {wrong ? (
          <p className="parent-modal__hint" role="status">
            Quase! Tente novamente.
          </p>
        ) : (
          <p className="parent-modal__hint" aria-hidden="true">
            Dica: conte nos dedos.
          </p>
        )}
        <button type="button" className="btn btn--soft btn--small" onClick={onClose}>
          Voltar para o Mundinho
        </button>
      </div>
    </div>
  )
}
