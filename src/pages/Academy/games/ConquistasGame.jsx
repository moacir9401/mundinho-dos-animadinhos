import { useState } from 'react'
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
import { buildConquistasSteps } from '../academyGames.js'

export default function ConquistasGame({ game, level, onExit, onReplayStart }) {
  const { awardStars, finishAcademy } = useApp()
  const { later } = useTimeouts()
  const character = CHARACTERS_BY_ID[game.characterId]
  const [steps, setSteps] = useState(() => buildConquistasSteps(level))
  const [stepIndex, setStepIndex] = useState(0)
  const [choices, setChoices] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [nudged, setNudged] = useState(false)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const step = steps[stepIndex]
  const complete = stepIndex >= steps.length

  useNarration(step?.speech ?? '', {
    delay: 480,
    enabled: !done && !locked && Boolean(step),
  })

  useIdleNudge(
    () => {
      if (!step || locked || done) return
      setNudged(true)
      audioService.speak(step.speech)
    },
    { enabled: !done && !locked && Boolean(step) },
  )

  const repeat = () => {
    if (step) audioService.speak(step.speech)
  }

  const choose = (option) => {
    if (!step || locked || done) return
    setLocked(true)
    setNudged(false)
    const nextChoices = [...choices, option]
    setChoices(nextChoices)
    setFeedback({ status: 'correct', message: option.reply })
    audioService.playSfx('match')
    audioService.speak(option.reply)
    awardStars(1)

    later(() => {
      if (stepIndex + 1 >= steps.length) {
        setFeedback({ status: 'correct', message: 'Sua brincadeira ficou pronta! Muito bem!' })
        audioService.playSfx('success')
        audioService.speak('Muito bem! Sua brincadeira ficou pronta!')
        later(() => {
          finishAcademy(game.id, level, 3)
          setDone(true)
        }, 1300)
        return
      }
      setStepIndex((current) => current + 1)
      setFeedback(null)
      setLocked(false)
    }, 1500)
  }

  const replay = () => {
    onReplayStart?.()
    setSteps(buildConquistasSteps(level))
    setStepIndex(0)
    setChoices([])
    setFeedback(null)
    setNudged(false)
    setLocked(false)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game academy-game" style={{ '--academy-accent': game.color }}>
        <div className="round-topline">
          <ProgressDots total={steps.length} current={Math.min(stepIndex, steps.length)} label="Escolhas" />
          <span className="round-count">
            {Math.min(stepIndex + 1, steps.length)} de {steps.length}
          </span>
        </div>

        <PromptBubble
          character={character}
          text={step?.prompt ?? 'Sua brincadeira está pronta!'}
          caption="Escolha com carinho. Tudo o que você escolher é legal!"
          onRepeat={repeat}
        />

        <div
          className="skill-panel academy-build-card"
          style={{ '--skill-accent': game.color }}
        >
          <span className="skill-tag">Sua brincadeira</span>
          <div className="academy-build" aria-label="Escolhas da sua brincadeira">
            {steps.map((item, index) => {
              const choice = choices[index]
              return (
                <div
                  key={item.id}
                  className={`academy-build__slot ${choice ? 'is-filled' : ''} ${
                    index === stepIndex && !complete ? 'is-next' : ''
                  }`.trim()}
                >
                  <span className="academy-build__emoji" aria-hidden="true">
                    {choice ? choice.sceneEmoji : '?'}
                  </span>
                  <span className="academy-build__label">{choice ? choice.label : '...'}</span>
                </div>
              )
            })}
          </div>
        </div>

        {step && !complete ? (
          <div className="academy-choice-board" aria-label="Opções para escolher">
            {step.options.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`academy-choice-tile ${nudged ? 'is-hint' : ''}`.trim()}
                style={{ '--choice-color': game.color, '--choice-dark': game.colorDark }}
                onClick={() => choose(option)}
                disabled={locked || done}
                aria-label={option.label}
              >
                <span className="academy-choice-tile__emoji" aria-hidden="true">
                  {option.emoji}
                </span>
                <span className="academy-choice-tile__label">{option.label}</span>
              </button>
            ))}
          </div>
        ) : null}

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
        seed={game.title.length * 31}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Voltar para os níveis"
      />
    </>
  )
}
