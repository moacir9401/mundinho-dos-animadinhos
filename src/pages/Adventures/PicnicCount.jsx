import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingBasket } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { CHARACTERS_BY_ID } from '../../data/characters.js'
import { NUMBER_WORDS } from '../../data/numbers.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import FeedbackBanner from '../../components/games/FeedbackBanner.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import { buildPicnicRounds } from './adventureGame.js'
import './Adventures.css'

const ADVENTURE_ID = 'piquenique-contado'

export default function PicnicCount() {
  const navigate = useNavigate()
  const { awardStars, finishAdventure } = useApp()
  const { later } = useTimeouts()
  useStartWorld('aventuras')

  const [rounds, setRounds] = useState(() => buildPicnicRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [counted, setCounted] = useState([])
  const [solved, setSolved] = useState(false)
  const [wrongNumbers, setWrongNumbers] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const allCounted = counted.length >= round.count
  const hadHint = wrongNumbers.length >= 2
  const countName = `${NUMBER_WORDS[round.count]} ${round.set.name}`
  const countSpeech = countName.charAt(0).toUpperCase() + countName.slice(1)

  useNarration(allCounted ? 'Agora escolha o número certo.' : round.prompt, {
    delay: 520,
    enabled: !solved && !done,
  })

  const repeat = () => {
    if (solved) {
      audioService.speak(`Muito bem! ${countSpeech}!`)
    } else if (allCounted) {
      audioService.speak(`${round.prompt} Agora escolha o número certo.`)
    } else {
      audioService.speak(`${round.prompt} Toque nas comidinhas para contar.`)
    }
  }

  const tapItem = (itemIndex) => {
    if (solved || done) return
    const order = counted.indexOf(itemIndex)
    if (order >= 0) {
      audioService.speak(NUMBER_WORDS[order + 1])
      return
    }
    const next = [...counted, itemIndex]
    setCounted(next)
    audioService.playSfx('count')
    audioService.speak(NUMBER_WORDS[next.length], { interrupt: true })
  }

  const chooseNumber = (value) => {
    if (solved || done || wrongNumbers.includes(value)) return

    if (value === round.count) {
      setSolved(true)
      setFeedback({ status: 'correct', message: `Isso! ${countSpeech}!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${countSpeech}!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishAdventure(ADVENTURE_ID, 3)
          setDone(true)
          return
        }
        setRoundIndex((current) => current + 1)
        setCounted([])
        setSolved(false)
        setWrongNumbers([])
        setFeedback(null)
      }, 1600)
      return
    }

    const nextWrong = [...wrongNumbers, value]
    setWrongNumbers(nextWrong)
    audioService.playSfx('wrong')
    if (nextWrong.length >= 2) {
      setFeedback({ status: 'hint', message: `Olha o número brilhante: ${round.count}!` })
      audioService.speak(`Olha o número brilhante! É ${NUMBER_WORDS[round.count]}.`)
    } else {
      setFeedback({ status: 'retry', message: 'Quase! Conte devagar e tente outra vez.' })
      audioService.speak('Quase! Conte devagar e tente outra vez.')
    }
  }

  const replay = () => {
    setDone(false)
    setRounds(buildPicnicRounds())
    setRoundIndex(0)
    setCounted([])
    setSolved(false)
    setWrongNumbers([])
    setFeedback(null)
  }

  return (
    <div className="game-page adventures-page picnic-page" style={{ '--world-light': '#fff6d6' }}>
      <TopBar
        title="O piquenique contado"
        emoji="🧺"
        backTo="/aventuras"
        backLabel="Voltar para as aventuras"
      />
      <div className="game-content adventures-content">
        <div className="game-stage game-stage--top">
          <div className="round-topline">
            <ProgressDots
              total={rounds.length}
              current={solved ? roundIndex + 1 : roundIndex}
              label="Rodadas do piquenique contado"
            />
            <span className="round-count">
              {roundIndex + 1} de {rounds.length}
            </span>
          </div>

          <PromptBubble
            character={CHARACTERS_BY_ID.coelhinha}
            text={solved ? `Você contou ${countName}!` : round.prompt}
            caption={
              solved
                ? 'O lanche está quase pronto!'
                : allCounted
                  ? 'Agora escolha o número certo.'
                  : 'Toque nas comidinhas para contar.'
            }
            onRepeat={repeat}
          />

          <div className="picnic-scene">
            <span className="picnic-scene__sun" aria-hidden="true">☀️</span>
            <div className="picnic-blanket">
              <div className="picnic-blanket__head">
                <span className="picnic-blanket__tag">🧺 Piquenique da turma</span>
                <span
                  className="picnic-blanket__set"
                  style={{ '--set-color': round.set.color, '--set-bg': round.set.background }}
                >
                  {round.set.emoji} {round.set.name}
                </span>
              </div>

              <div
                className="picnic-items"
                role="group"
                aria-label={`${round.count} ${round.set.name} para contar`}
              >
                {round.items.map((itemIndex) => {
                  const order = counted.indexOf(itemIndex)
                  const isCounted = order >= 0
                  return (
                    <button
                      key={itemIndex}
                      type="button"
                      className={`picnic-item ${isCounted ? 'is-counted' : ''}`.trim()}
                      style={{ '--set-color': round.set.color, '--set-bg': round.set.background }}
                      onClick={() => tapItem(itemIndex)}
                      disabled={solved}
                      aria-label={
                        isCounted
                          ? `${round.set.singular} contada: ${order + 1}`
                          : `${round.set.singular} para contar`
                      }
                    >
                      <span className="picnic-item__emoji" aria-hidden="true">
                        {round.set.emoji}
                      </span>
                      {isCounted ? (
                        <span className="picnic-item__badge" aria-hidden="true">
                          {order + 1}
                        </span>
                      ) : null}
                    </button>
                  )
                })}
              </div>

              <p className="picnic-blanket__hint">
                {allCounted ? 'Agora escolha o número certo!' : 'Cada toque conta uma comidinha.'}
              </p>
            </div>
          </div>

          <div className="picnic-numbers" role="group" aria-label="Escolher o número">
            {round.options.map((value) => {
              const isWrong = wrongNumbers.includes(value)
              const isHint = !solved && hadHint && value === round.count
              const isCorrect = solved && value === round.count
              return (
                <button
                  key={value}
                  type="button"
                  className={`picnic-number ${isWrong ? 'is-wrong' : ''} ${isHint ? 'is-hint' : ''} ${isCorrect ? 'is-correct' : ''}`.trim()}
                  onClick={() => chooseNumber(value)}
                  disabled={solved || isWrong}
                  aria-label={`Número ${value}, ${NUMBER_WORDS[value]}`}
                >
                  <span className="picnic-number__value">{value}</span>
                  <span className="picnic-number__word">{NUMBER_WORDS[value]}</span>
                </button>
              )
            })}
          </div>

          <div className="feedback-slot">
            <FeedbackBanner status={feedback?.status} message={feedback?.message} />
          </div>

          <p className="adventure-tip">
            <ShoppingBasket size={16} strokeWidth={2.8} aria-hidden="true" /> Conte as comidinhas e escolha o número certo.
          </p>
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🧺"
        title="Piquenique pronto!"
        message="Você contou tudo e escolheu os números certos. A turma está pronta para lanchar!"
        stars={3}
        onReplay={replay}
        onExit={() => navigate('/aventuras')}
        exitLabel="Outras aventuras"
        seed={61}
      />
    </div>
  )
}
