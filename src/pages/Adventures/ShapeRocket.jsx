import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Rocket } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { CHARACTERS_BY_ID } from '../../data/characters.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import FeedbackBanner from '../../components/games/FeedbackBanner.jsx'
import ShapeGlyph from '../../components/shapes/ShapeGlyph.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import { buildRocketRounds } from './adventureGame.js'
import './Adventures.css'

const ADVENTURE_ID = 'foguete-das-formas'

export default function ShapeRocket() {
  const navigate = useNavigate()
  const { awardStars, finishAdventure } = useApp()
  const { later } = useTimeouts()
  useStartWorld('aventuras')

  const [rounds, setRounds] = useState(() => buildRocketRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [solved, setSolved] = useState(false)
  const [wrongShapes, setWrongShapes] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const hadHint = wrongShapes.length >= 2
  const shapeLabel = `${round.shape.article === 'a' ? 'A' : 'O'} ${round.shape.name.toLowerCase()}`

  useNarration(round.prompt, { delay: 520, enabled: !solved && !done })

  const repeat = () => {
    if (solved) {
      audioService.speak(`Muito bem! ${shapeLabel} encaixou!`)
    } else {
      audioService.speak(`${round.prompt} Olhe o buraco da janela.`)
    }
  }

  const chooseShape = (shape) => {
    if (solved || done || wrongShapes.includes(shape.id)) return

    if (shape.id === round.shape.id) {
      setSolved(true)
      setFeedback({ status: 'correct', message: `${shapeLabel} encaixou!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${shapeLabel} encaixou!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishAdventure(ADVENTURE_ID, 3)
          setDone(true)
          return
        }
        setRoundIndex((current) => current + 1)
        setSolved(false)
        setWrongShapes([])
        setFeedback(null)
      }, 1600)
      return
    }

    const nextWrong = [...wrongShapes, shape.id]
    setWrongShapes(nextWrong)
    audioService.playSfx('wrong')
    if (nextWrong.length >= 2) {
      setFeedback({ status: 'hint', message: `Olha a forma brilhante: ${round.shape.name.toLowerCase()}!` })
      audioService.speak(`Olha a forma brilhante! ${shapeLabel}.`)
    } else {
      setFeedback({ status: 'retry', message: 'Quase! Olhe o buraco da janela.' })
      audioService.speak('Quase! Olhe o buraco da janela.')
    }
  }

  const replay = () => {
    setDone(false)
    setRounds(buildRocketRounds())
    setRoundIndex(0)
    setSolved(false)
    setWrongShapes([])
    setFeedback(null)
  }

  return (
    <div className="game-page adventures-page rocket-page" style={{ '--world-light': '#f0e5ff' }}>
      <TopBar
        title="O foguete das formas"
        emoji="🚀"
        backTo="/aventuras"
        backLabel="Voltar para as aventuras"
      />
      <div className="game-content adventures-content">
        <div className="game-stage game-stage--top">
          <div className="round-topline">
            <ProgressDots
              total={rounds.length}
              current={solved ? roundIndex + 1 : roundIndex}
              label="Rodadas do foguete das formas"
            />
            <span className="round-count">
              {roundIndex + 1} de {rounds.length}
            </span>
          </div>

          <PromptBubble
            character={CHARACTERS_BY_ID.monstrinho}
            text={solved ? `${shapeLabel} encaixou!` : round.prompt}
            caption={solved ? 'Prepare o próximo encaixe!' : 'Olhe o buraco e escolha a forma igual.'}
            onRepeat={repeat}
          />

          <div className="rocket-scene">
            <span className="rocket-scene__star rocket-scene__star--1" aria-hidden="true">✦</span>
            <span className="rocket-scene__star rocket-scene__star--2" aria-hidden="true">✧</span>
            <span className="rocket-scene__star rocket-scene__star--3" aria-hidden="true">✦</span>

            <div className={`rocket ${solved ? 'is-ready' : ''}`.trim()} aria-hidden="true">
              <span className="rocket__nose" />
              <span className="rocket__body">
                <span className={`rocket__window ${solved ? 'is-filled' : ''}`.trim()}>
                  <ShapeGlyph
                    shapeId={round.shape.id}
                    variant={solved ? 'filled' : 'hole'}
                    color={round.shape.color}
                  />
                </span>
                <span className="rocket__name">FOGUETE</span>
              </span>
              <span className="rocket__fin rocket__fin--left" />
              <span className="rocket__fin rocket__fin--right" />
              <span className={`rocket__flame ${solved ? 'is-on' : ''}`.trim()} />
            </div>

            <p className="rocket-scene__label">
              {solved ? 'Encaixe perfeito! 🚀' : 'Qual forma entra na janela?'}
            </p>
          </div>

          <div className="rocket-options" role="group" aria-label="Escolher uma forma">
            {round.options.map((shape) => {
              const isWrong = wrongShapes.includes(shape.id)
              const isHint = !solved && hadHint && shape.id === round.shape.id
              const isCorrect = solved && shape.id === round.shape.id
              return (
                <button
                  key={shape.id}
                  type="button"
                  className={`rocket-choice ${isWrong ? 'is-wrong' : ''} ${isHint ? 'is-hint' : ''} ${isCorrect ? 'is-correct' : ''}`.trim()}
                  onClick={() => chooseShape(shape)}
                  disabled={solved || isWrong}
                  aria-label={`Forma ${shape.name}`}
                >
                  <ShapeGlyph shapeId={shape.id} color={shape.color} />
                  <span className="rocket-choice__name">{shape.name}</span>
                </button>
              )
            })}
          </div>

          <div className="feedback-slot">
            <FeedbackBanner status={feedback?.status} message={feedback?.message} />
          </div>

          <p className="adventure-tip">
            <Rocket size={16} strokeWidth={2.8} aria-hidden="true" /> Cada forma tem o seu lugar no foguete.
          </p>
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🚀"
        title="Decolagem!"
        message="O foguete ficou pronto e o Monstrinho foi passear entre as estrelas!"
        stars={3}
        onReplay={replay}
        onExit={() => navigate('/aventuras')}
        exitLabel="Outras aventuras"
        seed={59}
      />
    </div>
  )
}
