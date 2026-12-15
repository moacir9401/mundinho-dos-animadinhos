import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TOTAL_NUMBER_ROUNDS, buildNumberRound } from './numberGame.js'
import { NUMBER_WORDS } from '../../data/numbers.js'
import { useApp } from '../../app/AppProvider.jsx'
import { characterForWorld } from '../../data/worlds.js'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import OptionTile from '../../components/games/OptionTile.jsx'
import FeedbackBanner from '../../components/games/FeedbackBanner.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import './Numbers.css'

export default function Numbers() {
  const navigate = useNavigate()
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  useStartWorld('numeros')

  const [roundIndex, setRoundIndex] = useState(0)
  const [round, setRound] = useState(() => buildNumberRound(0))
  const [counted, setCounted] = useState([])
  const [statuses, setStatuses] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)
  const mistakesRef = useRef(0)

  const allCounted = counted.length >= round.count
  const countWord = NUMBER_WORDS[round.count]

  useNarration(allCounted ? round.question : round.prompt, {
    delay: allCounted ? 900 : 550,
    enabled: !done,
  })

  const repeat = () => {
    audioService.speak(allCounted ? round.question : round.prompt)
  }

  const tapObject = (objectIndex) => {
    if (done) return
    const alreadyIndex = counted.indexOf(objectIndex)
    if (alreadyIndex >= 0) {
      audioService.speak(NUMBER_WORDS[alreadyIndex + 1])
      return
    }
    const next = [...counted, objectIndex]
    setCounted(next)
    audioService.playSfx('count')
    audioService.speak(NUMBER_WORDS[next.length], { interrupt: true })
  }

  const chooseNumber = (value) => {
    if (!allCounted || locked || done) return
    if (value === round.count) {
      setLocked(true)
      setStatuses({ [value]: 'correct' })
      setFeedback({ status: 'correct', message: `Isso! ${round.count} ${round.count === 1 ? round.set.singular : round.set.name}!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${countWord} ${round.count === 1 ? round.set.singular : round.set.name}!`)
      awardStars(1)

      later(() => {
        if (roundIndex + 1 >= TOTAL_NUMBER_ROUNDS) {
          finishWorld('numeros', 3)
          setDone(true)
        } else {
          const nextIndex = roundIndex + 1
          setRoundIndex(nextIndex)
          setRound(buildNumberRound(nextIndex))
          setCounted([])
          setStatuses({})
          setFeedback(null)
          setLocked(false)
          mistakesRef.current = 0
        }
      }, 1550)
      return
    }

    mistakesRef.current += 1
    audioService.playSfx('wrong')
    const attempts = mistakesRef.current
    if (attempts >= 2) {
      setStatuses({ [value]: 'wrong', [round.count]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha o número brilhante!' })
      audioService.speak('Olha o número brilhante! Tente outra vez.')
    } else {
      setStatuses({ [value]: 'wrong' })
      setFeedback({ status: 'retry', message: 'Quase! Conte outra vez.' })
      audioService.speak('Quase! Conte outra vez.')
    }
    later(() => {
      setStatuses((previous) => {
        const next = { ...previous }
        delete next[value]
        return next
      })
    }, 650)
  }

  const replay = () => {
    setDone(false)
    setRoundIndex(0)
    setRound(buildNumberRound(0))
    setCounted([])
    setStatuses({})
    setFeedback(null)
    setLocked(false)
    mistakesRef.current = 0
  }

  return (
    <div className="game-page numbers-page" style={{ '--world-light': '#e3edff' }}>
      <TopBar title="Mundo dos Números" emoji="🔢" backTo="/mundos" />
      <div className="game-content">
        <div className="game-stage">
          <div className="round-topline">
            <ProgressDots total={TOTAL_NUMBER_ROUNDS} current={roundIndex} label="Rodadas de contagem" />
            <span className="round-count">
              {roundIndex + 1} de {TOTAL_NUMBER_ROUNDS}
            </span>
          </div>

          <PromptBubble
            guide="⭐"
            character={characterForWorld('numeros')}
            text={allCounted ? round.question : round.prompt}
            caption={allCounted ? 'Escolha o número certo.' : 'Cada toque conta um.'}
            onRepeat={repeat}
          />

          <div
            className={`count-grid count-grid--${round.count === 1 ? 'single' : round.count <= 3 ? 'trio' : 'many'}`}
            data-count={round.count}
            style={{
              '--cols': round.columns,
              '--set-color': round.set.color,
              '--set-bg': round.set.background,
              '--object-index': 0,
            }}
            aria-label={`${round.count} ${round.set.name} para contar`}
          >
            {round.objects.map((objectIndex) => {
              const order = counted.indexOf(objectIndex)
              const isCounted = order >= 0
              return (
                <button
                  key={objectIndex}
                  type="button"
                  className={`count-object ${isCounted ? 'is-counted' : ''}`.trim()}
                  onClick={() => tapObject(objectIndex)}
                  aria-label={
                    isCounted
                      ? `${round.set.singular} número ${order + 1}. Ouvir de novo.`
                      : `Contar ${round.set.singular}`
                  }
                >
                  <span className="count-object__emoji" aria-hidden="true">
                    {round.set.emoji}
                  </span>
                  {isCounted ? (
                    <span className="count-object__badge" aria-hidden="true">
                      {order + 1}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          {allCounted ? (
            <div className="number-options anim-fade-up">
              <div className="options-grid" data-cols="3">
                {round.options.map((value) => (
                  <OptionTile
                    key={value}
                    className="number-option"
                    status={statuses[value] ?? 'idle'}
                    disabled={locked}
                    onClick={() => chooseNumber(value)}
                    label={NUMBER_WORDS[value]}
                    ariaLabel={`O número ${value}, ${NUMBER_WORDS[value]}`}
                  >
                    <span className="number-option__numeral">{value}</span>
                  </OptionTile>
                ))}
              </div>
            </div>
          ) : (
            <div className="count-helper">
              <span className="count-helper__dots" aria-hidden="true">
                {round.objects.map((objectIndex) => (
                  <span key={objectIndex} className={counted.includes(objectIndex) ? 'is-done' : ''} />
                ))}
              </span>
              <span>{counted.length} contado{counted.length === 1 ? '' : 's'}</span>
            </div>
          )}

          <div className="feedback-slot">
            <FeedbackBanner status={feedback?.status} message={feedback?.message} />
          </div>
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🎈"
        title="Contou tudinho!"
        message="Você contou maçãs, flores e muitas surpresas. Que orgulho!"
        stars={3}
        onReplay={replay}
        onExit={() => navigate('/mundos')}
        seed={9}
      />
    </div>
  )
}
