import { useState } from 'react'
import { useApp } from '../../app/AppProvider.jsx'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import PromptBubble from '../common/PromptBubble.jsx'
import ProgressDots from '../common/ProgressDots.jsx'
import OptionTile from '../games/OptionTile.jsx'
import FeedbackBanner from '../games/FeedbackBanner.jsx'
import Celebration from '../animations/Celebration.jsx'

function resolve(value, ...args) {
  return typeof value === 'function' ? value(...args) : value
}

/**
 * Base das brincadeiras de escolha dos novos mundos.
 * Cuida de acerto, dica, estrela, troca de rodada e celebração.
 */
export default function ChoiceRounds({
  worldId,
  buildRounds,
  progressLabel = 'Rodadas',
  guide,
  character,
  promptText,
  promptCaption,
  correctId,
  successMessage,
  successSpeech,
  retryMessage,
  hintMessage,
  renderCard,
  renderOption,
  optionLabel = (option) => option.label,
  optionClassName = '',
  columns = 3,
  celebration,
  onExit,
  exitLabel = 'Escolher outra brincadeira',
}) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds, setRounds] = useState(() => buildRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [statuses, setStatuses] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)
  const round = rounds[roundIndex]

  useNarration(round?.speech ?? '', { delay: 500, enabled: !done })

  const repeat = () => {
    if (round) audioService.speak(round.speech)
  }

  const choose = (option) => {
    if (!round || locked || done) return

    if (option.id === correctId(round)) {
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: resolve(successMessage, round, option) })
      audioService.playSfx('success')
      audioService.speak(resolve(successSpeech, round, option))
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishWorld(worldId, 3)
          setDone(true)
        } else {
          setRoundIndex((current) => current + 1)
          setStatuses({})
          setFeedback(null)
          setMistakes(0)
          setLocked(false)
        }
      }, 2400)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setStatuses({ [option.id]: 'wrong', [correctId(round)]: 'hint' })
      setFeedback({ status: 'hint', message: resolve(hintMessage, round, option) })
      audioService.speak(resolve(hintMessage, round, option))
    } else {
      setStatuses({ [option.id]: 'wrong' })
      setFeedback({ status: 'retry', message: resolve(retryMessage, round, option) })
      audioService.speak(resolve(retryMessage, round, option))
    }
    setLocked(true)
    later(() => {
      setLocked(false)
      setStatuses((previous) => {
        const next = { ...previous }
        if (nextMistakes < 2) delete next[option.id]
        return next
      })
    }, 800)
  }

  const replay = () => {
    setRounds(buildRounds())
    setRoundIndex(0)
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  if (!round) return null

  return (
    <>
      <div className="game-stage skill-game">
        <div className="round-topline">
          <ProgressDots total={rounds.length} current={roundIndex} label={progressLabel} />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          character={character}
          guide={character ? undefined : guide}
          text={resolve(promptText, round)}
          caption={resolve(promptCaption, round)}
          onRepeat={repeat}
        />

        {renderCard(round, repeat)}

        <div className="options-grid skill-options" data-cols={columns}>
          {round.options.map((option) => (
            <OptionTile
              key={option.id}
              status={statuses[option.id] ?? 'idle'}
              disabled={locked}
              onClick={() => choose(option)}
              label={resolve(optionLabel, option, round)}
              ariaLabel={resolve(optionLabel, option, round)}
              className={optionClassName}
              style={{ '--skill-accent': round.color }}
            >
              {renderOption ? renderOption(option, round) : null}
            </OptionTile>
          ))}
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji={celebration?.emoji ?? '🌟'}
        title={celebration?.title ?? 'Você conseguiu!'}
        message={celebration?.message ?? 'Muito bem, Samuel!'}
        stars={celebration?.stars ?? 3}
        seed={celebration?.seed ?? 7}
        onReplay={replay}
        onExit={onExit}
        exitLabel={exitLabel}
      />
    </>
  )
}
