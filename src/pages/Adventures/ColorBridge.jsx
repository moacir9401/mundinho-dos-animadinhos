import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Flag } from 'lucide-react'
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
import Celebration from '../../components/animations/Celebration.jsx'
import { buildBridgeRounds, COLOR_ADJECTIVES } from './adventureGame.js'
import './Adventures.css'

const ADVENTURE_ID = 'ponte-das-cores'

export default function ColorBridge() {
  const navigate = useNavigate()
  const { awardStars, finishAdventure } = useApp()
  const { later } = useTimeouts()
  useStartWorld('aventuras')

  const [rounds, setRounds] = useState(() => buildBridgeRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [crossed, setCrossed] = useState(false)
  const [wrongColors, setWrongColors] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const hadHint = wrongColors.length >= 2

  useNarration(round.prompt, { delay: 520, enabled: !crossed && !done })

  const repeat = () => {
    if (crossed) {
      audioService.speak(`Muito bem! A pedra ${round.adjective} é a certa.`)
    } else {
      audioService.speak(`${round.prompt} Toque na pedra com a cor certa.`)
    }
  }

  const chooseColor = (color) => {
    if (crossed || done || wrongColors.includes(color.id)) return

    if (color.id === round.color.id) {
      setCrossed(true)
      setFeedback({ status: 'correct', message: `Isso! A pedra ${round.adjective} é a certa!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! A pedra ${round.adjective} é a certa!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishAdventure(ADVENTURE_ID, 3)
          setDone(true)
          return
        }
        setRoundIndex((current) => current + 1)
        setCrossed(false)
        setWrongColors([])
        setFeedback(null)
      }, 1600)
      return
    }

    const nextWrong = [...wrongColors, color.id]
    setWrongColors(nextWrong)
    audioService.playSfx('wrong')
    if (nextWrong.length >= 2) {
      setFeedback({ status: 'hint', message: `Olha o brilho! A pedra ${round.adjective} é a certa.` })
      audioService.speak(`Olha o brilho! A pedra ${round.adjective} é a certa.`)
    } else {
      setFeedback({ status: 'retry', message: 'Essa pedra balança… tente outra cor!' })
      audioService.speak('Essa pedra balança! Tente outra cor.')
    }
  }

  const replay = () => {
    setDone(false)
    setRounds(buildBridgeRounds())
    setRoundIndex(0)
    setCrossed(false)
    setWrongColors([])
    setFeedback(null)
  }

  return (
    <div className="game-page adventures-page bridge-page" style={{ '--world-light': '#e3edff' }}>
      <TopBar
        title="A ponte das cores"
        emoji="🌈"
        backTo="/aventuras"
        backLabel="Voltar para as aventuras"
      />
      <div className="game-content adventures-content">
        <div className="game-stage game-stage--top">
          <div className="round-topline">
            <ProgressDots
              total={rounds.length}
              current={crossed ? roundIndex + 1 : roundIndex}
              label="Rodadas da ponte das cores"
            />
            <span className="round-count">
              {roundIndex + 1} de {rounds.length}
            </span>
          </div>

          <PromptBubble
            character={CHARACTERS_BY_ID.coala}
            text={crossed ? `A pedra ${round.adjective} é a certa!` : round.prompt}
            caption={crossed ? 'Muito bem! Vamos para a próxima pedra.' : 'Toque na pedra com a cor certa.'}
            onRepeat={repeat}
          />

          <div className="bridge-scene">
            <div className="bridge-scene__deco" aria-hidden="true">
              <span className="bridge-scene__sun">☀️</span>
              <span className="bridge-scene__cloud bridge-scene__cloud--1" />
              <span className="bridge-scene__cloud bridge-scene__cloud--2" />
              <span className="bridge-scene__flag">🚩</span>
            </div>

            <div className="bridge-stones" aria-label="Pedras coloridas do rio">
              {round.options.map((color) => {
                const isWrong = wrongColors.includes(color.id)
                const isHint = !crossed && hadHint && color.id === round.color.id
                const isCrossed = crossed && color.id === round.color.id
                const adjective = COLOR_ADJECTIVES[color.id] ?? color.name.toLowerCase()
                return (
                  <button
                    key={color.id}
                    type="button"
                    className={`bridge-stone ${isWrong ? 'is-wrong' : ''} ${isHint ? 'is-hint' : ''} ${isCrossed ? 'is-crossed' : ''}`.trim()}
                    style={{
                      '--stone-color': color.hex,
                      '--stone-dark': color.dark,
                      '--stone-light': color.light,
                    }}
                    onClick={() => chooseColor(color)}
                    disabled={crossed || isWrong}
                    aria-label={isCrossed ? `Pedra ${adjective}, a certa` : `Pedra ${adjective}`}
                  >
                    <span className="bridge-stone__rock" aria-hidden="true">
                      {isCrossed ? <Check size={26} strokeWidth={3.4} /> : <span className="bridge-stone__shine" />}
                    </span>
                    <span className="bridge-stone__name">{adjective.charAt(0).toUpperCase() + adjective.slice(1)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="feedback-slot">
            <FeedbackBanner status={feedback?.status} message={feedback?.message} />
          </div>

          <p className="adventure-tip">
            <Flag size={16} strokeWidth={2.8} aria-hidden="true" /> O Coala quer chegar do outro lado do rio.
          </p>
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🌈"
        title="O Coala atravessou!"
        message="Todas as pedras coloridas ficaram firmes. Que ponte linda você montou!"
        stars={3}
        onReplay={replay}
        onExit={() => navigate('/aventuras')}
        exitLabel="Outras aventuras"
        seed={53}
      />
    </div>
  )
}
