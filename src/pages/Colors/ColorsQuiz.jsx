import { useEffect, useRef, useState } from 'react'
import { TOTAL_ROUNDS, buildColorRound } from './colorGame.js'
import { useApp } from '../../app/AppProvider.jsx'
import { characterForWorld } from '../../data/worlds.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import OptionTile from '../../components/games/OptionTile.jsx'
import FeedbackBanner from '../../components/games/FeedbackBanner.jsx'
import Celebration from '../../components/animations/Celebration.jsx'

function ColorBlob({ color }) {
  return (
    <span
      className="color-blob"
      style={{ '--blob': color.hex, '--blob-dark': color.dark }}
      aria-hidden="true"
    >
      <span className="color-blob__shine" />
    </span>
  )
}

export default function ColorsQuiz({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [roundIndex, setRoundIndex] = useState(0)
  const [round, setRound] = useState(() => buildColorRound(0))
  const [statuses, setStatuses] = useState({})
  const [locked, setLocked] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const mistakesRef = useRef(0)

  useNarration(round.prompt, { delay: 550, enabled: !done })

  useEffect(() => {
    setStatuses({})
    setFeedback(null)
    setLocked(false)
    mistakesRef.current = 0
  }, [round.id])

  const repeat = () => {
    audioService.speak(`${round.prompt} ${round.type === 'match-color' ? 'Olhe a cor grande.' : ''}`)
  }

  const choose = (option) => {
    if (locked || done) return
    const isCorrect = option.id === round.targetId

    if (isCorrect) {
      setLocked(true)
      setStatuses((previous) => ({ ...previous, [option.id]: 'correct' }))
      setFeedback({ status: 'correct', message: 'Isso! Muito bem!' })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${round.targetColor.name}!`)
      awardStars(1)

      later(() => {
        if (roundIndex + 1 >= TOTAL_ROUNDS) {
          finishWorld('cores', 3)
          setDone(true)
        } else {
          setRoundIndex((current) => current + 1)
          setRound(buildColorRound(roundIndex + 1))
        }
      }, 1500)
      return
    }

    mistakesRef.current += 1
    const attempts = mistakesRef.current
    audioService.playSfx('wrong')

    if (attempts >= 2) {
      setStatuses((previous) => ({ ...previous, [option.id]: 'wrong', [round.targetId]: 'hint' }))
      setFeedback({ status: 'hint', message: 'Olha a dica brilhante!' })
      audioService.speak('Olha a dica brilhante! Você consegue!')
    } else {
      setStatuses((previous) => ({ ...previous, [option.id]: 'wrong' }))
      setFeedback({ status: 'retry', message: 'Quase! Tenta de novo.' })
      audioService.speak('Quase! Tenta de novo.')
    }

    setLocked(true)
    later(() => {
      setLocked(false)
      setStatuses((previous) => {
        const next = { ...previous }
        delete next[option.id]
        return next
      })
    }, 620)
  }

  const replay = () => {
    setDone(false)
    setRoundIndex(0)
    setRound(buildColorRound(0))
    mistakesRef.current = 0
  }

  return (
    <>
      <div className="game-stage">
        <div className="round-topline">
          <ProgressDots total={TOTAL_ROUNDS} current={roundIndex} label="Rodadas de cores" />
          <span className="round-count">
            {roundIndex + 1} de {TOTAL_ROUNDS}
          </span>
        </div>

        <PromptBubble guide="⭐" character={characterForWorld('cores')} text={round.prompt} onRepeat={repeat} />

        {round.type === 'match-color' ? (
          <div className="color-reference">
            <span className="color-reference__label">Igual a esta!</span>
            <span className="color-reference__arrow" aria-hidden="true">
              ⤵
            </span>
            <span
              className="color-reference__blob"
              style={{ background: round.targetColor.hex }}
              aria-hidden="true"
            />
          </div>
        ) : null}

        <div className="options-grid" data-cols="3">
          {round.options.map((option) => {
            const status = statuses[option.id] ?? 'idle'
            if (round.type === 'find-object') {
              return (
                <OptionTile
                  key={option.id}
                  status={status}
                  disabled={locked}
                  onClick={() => choose(option)}
                  label={option.object.name}
                  ariaLabel={`Escolher ${option.object.name}`}
                >
                  <span className="option-emoji">{option.object.emoji}</span>
                </OptionTile>
              )
            }
            return (
              <OptionTile
                key={option.id}
                status={status}
                disabled={locked}
                onClick={() => choose(option)}
                label={option.color.name}
                ariaLabel={`Escolher a cor ${option.color.name}`}
              >
                <ColorBlob color={option.color} />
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
        emoji="🌈"
        title="Colorido demais!"
        message="Você encontrou todas as cores! Suas estrelinhas estão brilhando."
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Outras brincadeiras"
        seed={3}
      />
    </>
  )
}
