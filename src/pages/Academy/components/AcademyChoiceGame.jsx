import { useState } from 'react'
import { useApp } from '../../../app/AppProvider.jsx'
import { CHARACTERS_BY_ID } from '../../../data/characters.js'
import { useNarration } from '../../../hooks/useNarration.js'
import { useTimeouts } from '../../../hooks/useTimeouts.js'
import { audioService } from '../../../services/audio/audioService.js'
import PromptBubble from '../../../components/common/PromptBubble.jsx'
import ProgressDots from '../../../components/common/ProgressDots.jsx'
import OptionTile from '../../../components/games/OptionTile.jsx'
import FeedbackBanner from '../../../components/games/FeedbackBanner.jsx'
import Celebration from '../../../components/animations/Celebration.jsx'
import { useIdleNudge } from '../useIdleNudge.js'

function resolve(value, ...args) {
  return typeof value === 'function' ? value(...args) : value
}

/**
 * Base compartilhada dos jogos de escolha da Academia:
 * Encontre o Animadinho, Conversando, Brincando Juntos e Letras e Números.
 */
export default function AcademyChoiceGame({
  game,
  level,
  buildRounds,
  progressLabel = 'Rodadas',
  promptText,
  caption,
  correctId = (round) => round.correctId,
  successMessage,
  successSpeech,
  retryMessage,
  hintMessage,
  renderCard,
  renderOption,
  optionLabel = (option) => option.label,
  optionClassName = '',
  columns = 3,
  onExit,
  onReplayStart,
}) {
  const { awardStars, finishAcademy } = useApp()
  const { later } = useTimeouts()
  const character = CHARACTERS_BY_ID[game.characterId]
  const [rounds, setRounds] = useState(() => buildRounds(level))
  const [roundIndex, setRoundIndex] = useState(0)
  const [statuses, setStatuses] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const answerId = round ? correctId(round) : null

  useNarration(round?.speech ?? '', { delay: 480, enabled: !done && Boolean(round) })

  useIdleNudge(
    () => {
      if (!round || locked || done) return
      setStatuses({ [answerId]: 'hint' })
      setFeedback({ status: 'hint', message: resolve(hintMessage, round) })
      audioService.speak(round.speech)
    },
    { enabled: !done && !locked && Boolean(round) },
  )

  const repeat = () => {
    if (round) audioService.speak(round.speech)
  }

  const choose = (option) => {
    if (!round || locked || done) return

    if (option.id === answerId) {
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: resolve(successMessage, round, option) })
      audioService.playSfx('success')
      audioService.speak(resolve(successSpeech, round, option))
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishAcademy(game.id, level, 3)
          setDone(true)
          return
        }
        setRoundIndex((current) => current + 1)
        setStatuses({})
        setFeedback(null)
        setMistakes(0)
        setLocked(false)
      }, 2200)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setStatuses({ [option.id]: 'wrong', [answerId]: 'hint' })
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
        delete next[option.id]
        return next
      })
    }, 800)
  }

  const replay = () => {
    onReplayStart?.()
    setRounds(buildRounds(level))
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
      <div className="game-stage skill-game academy-game" style={{ '--academy-accent': game.color }}>
        <div className="round-topline">
          <ProgressDots total={rounds.length} current={roundIndex} label={progressLabel} />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          character={character}
          text={resolve(promptText, round)}
          caption={caption}
          onRepeat={repeat}
        />

        {renderCard(round, repeat)}

        <div className={`options-grid skill-options academy-options academy-options--${columns}`}>
          {round.options.map((option) => {
            const status = statuses[option.id] ?? 'idle'
            return (
              <OptionTile
                key={option.id}
                status={status}
                disabled={locked}
                onClick={() => choose(option)}
                label=""
                ariaLabel={resolve(optionLabel, option, round)}
                className={`academy-option ${optionClassName}`.trim()}
                style={{ '--skill-accent': round.color ?? game.color }}
              >
                {renderOption ? (
                  renderOption(option, round)
                ) : (
                  <span className="academy-option__emoji" aria-hidden="true">
                    {option.emoji}
                  </span>
                )}
              </OptionTile>
            )
          })}
        </div>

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
        seed={game.title.length * 13}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Voltar para os níveis"
      />
    </>
  )
}
