import { useEffect, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import CharacterAvatar from '../../../components/characters/CharacterAvatar.jsx'
import { CHARACTERS_BY_ID } from '../../../data/characters.js'
import { useNarration } from '../../../hooks/useNarration.js'
import { audioService } from '../../../services/audio/audioService.js'

/**
 * Demonstração animada em 3 passos antes de cada brincadeira da Academia.
 * Fala, mostra e deixa a criança começar quando quiser.
 */
export default function AcademyDemo({ game, onDone }) {
  const character = CHARACTERS_BY_ID[game.characterId]
  const steps = game.demo?.steps ?? []
  const [stepIndex, setStepIndex] = useState(0)
  const [loops, setLoops] = useState(0)
  const current = steps[stepIndex]
  const isLast = stepIndex >= steps.length - 1
  const narration =
    stepIndex === 0
      ? `${game.demo?.speech ?? game.speech} ${current?.caption ?? ''}`
      : `${current?.caption ?? ''}`

  useNarration(narration, { delay: stepIndex === 0 ? 380 : 260, enabled: true })

  useEffect(() => {
    if (!steps.length || isLast) return undefined
    const timer = window.setTimeout(() => {
      setStepIndex((index) => Math.min(steps.length - 1, index + 1))
    }, 2100)
    return () => window.clearTimeout(timer)
  }, [stepIndex, steps.length, isLast, loops])

  const replayDemo = () => {
    audioService.playSfx('pop')
    if (stepIndex === 0) {
      audioService.speak(
        `${game.demo?.speech ?? game.speech} ${steps[0]?.caption ?? ''}`,
        { interrupt: true },
      )
    }
    setStepIndex(0)
    setLoops((value) => value + 1)
  }

  const start = () => {
    audioService.playSfx('pop')
    onDone?.()
  }

  return (
    <section className="academy-demo" aria-label={`Demonstração de ${game.title}`}>
      <div className="academy-demo__friend">
        <CharacterAvatar character={character} size="lg" decorative />
      </div>

      <div className="academy-demo__card" style={{ '--academy-accent': game.color }}>
        <span className="academy-pill">Vamos ver como faz</span>
        <h2 className="academy-demo__title">{game.title}</h2>

        <div className="academy-demo__steps" aria-live="polite">
          {steps.map((step, index) => (
            <div
              key={`${step.caption}-${index}`}
              className={`academy-demo__step ${index === stepIndex ? 'is-current' : ''} ${
                index < stepIndex ? 'is-done' : ''
              }`.trim()}
            >
              <span className="academy-demo__number">{index + 1}</span>
              <span className="academy-demo__emoji" aria-hidden="true">
                {step.emoji}
              </span>
              <span className="academy-demo__caption">{step.caption}</span>
            </div>
          ))}
        </div>

        <p className="academy-demo__now" aria-live="polite">
          {current?.caption}
        </p>

        <div className="academy-demo__actions">
          <button type="button" className="btn btn--soft btn--small" onClick={replayDemo}>
            <RotateCcw size={19} strokeWidth={2.6} aria-hidden="true" />
            Ver de novo
          </button>
          <button type="button" className="btn btn--primary btn--big academy-demo__start" onClick={start}>
            <Play size={24} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
            Vamos brincar!
          </button>
        </div>
      </div>
    </section>
  )
}
