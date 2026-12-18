import { useState } from 'react'
import { Check } from 'lucide-react'
import { useApp } from '../../../app/AppProvider.jsx'
import { CHARACTERS_BY_ID } from '../../../data/characters.js'
import { useNarration } from '../../../hooks/useNarration.js'
import { useTimeouts } from '../../../hooks/useTimeouts.js'
import { audioService } from '../../../services/audio/audioService.js'
import PromptBubble from '../../../components/common/PromptBubble.jsx'
import ProgressDots from '../../../components/common/ProgressDots.jsx'
import FeedbackBanner from '../../../components/games/FeedbackBanner.jsx'
import Celebration from '../../../components/animations/Celebration.jsx'
import { useIdleNudge } from '../useIdleNudge.js'

/**
 * Base compartilhada dos jogos de ordenar passos:
 * Organize a História e Hora de Cuidar.
 */
export default function AcademySequenceGame({
  game,
  level,
  buildRounds,
  progressLabel = 'Histórias',
  promptText,
  caption,
  hintText,
  successText,
  onExit,
  onReplayStart,
}) {
  const { awardStars, finishAcademy } = useApp()
  const { later } = useTimeouts()
  const character = CHARACTERS_BY_ID[game.characterId]
  const [rounds, setRounds] = useState(() => buildRounds(level))
  const [roundIndex, setRoundIndex] = useState(0)
  const [placed, setPlaced] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [nudged, setNudged] = useState(false)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const nextStep = round?.steps?.[placed.length] ?? null
  const complete = Boolean(round) && placed.length >= round.steps.length

  useNarration(round?.speech ?? '', {
    delay: 480,
    enabled: !done && placed.length === 0 && Boolean(round),
  })

  useIdleNudge(
    () => {
      if (!round || locked || done || complete) return
      setNudged(true)
      audioService.speak(round.speech)
    },
    { enabled: !done && !locked && Boolean(round) },
  )

  const repeat = () => {
    if (round) audioService.speak(round.speech)
  }

  const choose = (step) => {
    if (!round || locked || done || complete || placed.includes(step.id)) return
    setNudged(false)

    if (nextStep && step.id === nextStep.id) {
      const nextPlaced = [...placed, step.id]
      setPlaced(nextPlaced)
      setMistakes(0)
      audioService.playSfx('match')
      audioService.speak(step.speech)
      setFeedback({ status: 'correct', message: `Muito bem! ${step.label}.` })

      if (nextPlaced.length >= round.steps.length) {
        setLocked(true)
        setFeedback({ status: 'correct', message: successText ?? 'Muito bem! Você organizou tudo direitinho!' })
        audioService.playSfx('success')
        if (round.completeSpeech) audioService.speak(round.completeSpeech)
        awardStars(1)
        later(() => {
          if (roundIndex + 1 >= rounds.length) {
            finishAcademy(game.id, level, 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setPlaced([])
          setFeedback(null)
          setMistakes(0)
          setLocked(false)
        }, 2400)
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2 && nextStep) {
      setFeedback({ status: 'hint', message: `Olha o passo brilhante: ${nextStep.label}.` })
      audioService.speak(`Olha o passo brilhante: ${nextStep.label}.`)
    } else if (nextStep) {
      setFeedback({ status: 'retry', message: `Calma! Agora é: ${nextStep.label}.` })
      audioService.speak(`Calma! Agora é ${nextStep.label}. Vamos tentar mais uma vez?`)
    }
    later(
      () => setFeedback((current) => (current?.status === 'wrong' ? null : current)),
      1800,
    )
  }

  const replay = () => {
    onReplayStart?.()
    setRounds(buildRounds(level))
    setRoundIndex(0)
    setPlaced([])
    setFeedback(null)
    setMistakes(0)
    setNudged(false)
    setLocked(false)
    setDone(false)
  }

  if (!round) return null

  return (
    <>
      <div className="game-stage skill-game academy-game" style={{ '--academy-accent': game.color }}>
        <div className="round-topline">
          <ProgressDots total={rounds.length} current={roundIndex} label={progressLabel} />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          character={character}
          text={promptText ? promptText(round) : round.speech}
          caption={caption}
          onRepeat={repeat}
        />

        <div
          className="skill-panel academy-sequence-card"
          style={{ '--skill-accent': round.color ?? game.color }}
        >
          <span className="skill-tag">{round.title ?? game.shortTitle}</span>
          <div className="academy-slots" aria-label="Ordem dos passos">
            {round.steps.map((step, index) => {
              const filled = index < placed.length
              return (
                <div
                  key={`${round.id}-${step.id}`}
                  className={`academy-slot ${filled ? 'is-filled' : ''} ${
                    index === placed.length ? 'is-next' : ''
                  }`.trim()}
                >
                  <span className="academy-slot__number">{index + 1}</span>
                  <span className="academy-slot__emoji" aria-hidden="true">
                    {filled ? step.emoji : '·'}
                  </span>
                  <span className="academy-slot__label">{filled ? step.label : '...'}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="academy-sequence-options" aria-label="Escolha o próximo passo">
          {round.options.map((step) => {
            const used = placed.includes(step.id)
            const isHint = !used && step.id === nextStep?.id && (mistakes >= 2 || nudged)
            return (
              <button
                key={`${round.id}-opt-${step.id}`}
                type="button"
                className={`academy-sequence-option ${used ? 'is-used' : ''} ${
                  isHint ? 'is-hint' : ''
                }`.trim()}
                onClick={() => choose(step)}
                disabled={used || locked || done}
                aria-label={used ? `${step.label}, já usado` : step.label}
              >
                <span className="academy-sequence-option__emoji" aria-hidden="true">
                  {step.emoji}
                </span>
                <span className="academy-sequence-option__label">{step.label}</span>
                {used ? (
                  <span className="academy-sequence-option__check" aria-hidden="true">
                    <Check size={17} strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        {hintText ? <p className="academy-caption">{hintText}</p> : null}

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji={game.celebration.emoji}
        title={game.celebration.title}
        message={game.celebration.message}
        stars={3}
        seed={game.title.length * 17}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Voltar para os níveis"
      />
    </>
  )
}
