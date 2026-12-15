import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { buildFitRound, buildShapeRound, TOTAL_SHAPE_ROUNDS } from './shapeGame.js'
import { useApp } from '../../app/AppProvider.jsx'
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
import ShapeGlyph from '../../components/shapes/ShapeGlyph.jsx'
import { SHAPES } from '../../data/shapes.js'
import './Shapes.css'

const MENU_SPEECH = 'Mundo das formas! Quer achar as formas ou encaixar? Escolha uma brincadeira.'

function ShapesMenu({ onChoose }) {
  useNarration(MENU_SPEECH, { delay: 450 })
  return (
    <div className="game-stage shapes-menu">
      <PromptBubble
        guide="⭐"
        text="Vamos brincar com as formas!"
        caption="Achar as formas ou encaixar?"
        onRepeat={() => audioService.speak(MENU_SPEECH)}
      />

      <div className="choice-grid">
        <button
          type="button"
          className="choice-card"
          style={{ '--card-accent': '#ff8c42', '--card-accent-dark': '#c75f18', '--card-light': '#ffecdc' }}
          onClick={() => onChoose('quiz')}
        >
          <span className="choice-card__icon" aria-hidden="true">
            🔷
          </span>
          <span className="choice-card__text">
            <strong>Achar as formas</strong>
            <small>Ouça o nome e toque na forma</small>
          </span>
          <span className="choice-card__sparkle" aria-hidden="true">✨</span>
        </button>

        <button
          type="button"
          className="choice-card"
          style={{ '--card-accent': '#9b5de5', '--card-accent-dark': '#6f36b5', '--card-light': '#f0e5ff' }}
          onClick={() => onChoose('fit')}
        >
          <span className="choice-card__icon" aria-hidden="true">
            🧩
          </span>
          <span className="choice-card__text">
            <strong>Encaixar as formas</strong>
            <small>Leve cada forma para o buraco igual</small>
          </span>
          <span className="choice-card__sparkle" aria-hidden="true">🌟</span>
        </button>
      </div>

      <div className="shapes-deco" aria-hidden="true">
        {SHAPES.map((shape) => (
          <span key={shape.id} className="shapes-deco__item">
            <ShapeGlyph shapeId={shape.id} color={shape.color} />
          </span>
        ))}
      </div>
    </div>
  )
}

function ShapeQuiz({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [roundIndex, setRoundIndex] = useState(0)
  const [round, setRound] = useState(() => buildShapeRound(0))
  const [statuses, setStatuses] = useState({})
  const [locked, setLocked] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const mistakesRef = useRef(0)

  useNarration(round.speech, { delay: 500, enabled: !done })

  const repeat = () => audioService.speak(round.speech)

  const choose = (option) => {
    if (locked || done) return
    if (option.id === round.targetId) {
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: `Isso! ${round.target.name}!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${round.target.article} ${round.target.name.toLowerCase()}!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= TOTAL_SHAPE_ROUNDS) {
          finishWorld('formas', 3)
          setDone(true)
        } else {
          const nextIndex = roundIndex + 1
          setRoundIndex(nextIndex)
          setRound(buildShapeRound(nextIndex))
          setStatuses({})
          setFeedback(null)
          setLocked(false)
          mistakesRef.current = 0
        }
      }, 1500)
      return
    }

    mistakesRef.current += 1
    audioService.playSfx('wrong')
    if (mistakesRef.current >= 2) {
      setStatuses({ [option.id]: 'wrong', [round.targetId]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha a forma brilhante!' })
      audioService.speak('Olha a forma brilhante! Tente de novo.')
    } else {
      setStatuses({ [option.id]: 'wrong' })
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
    setRound(buildShapeRound(0))
    setStatuses({})
    setFeedback(null)
    setLocked(false)
    mistakesRef.current = 0
  }

  return (
    <>
      <div className="game-stage">
        <div className="round-topline">
          <ProgressDots total={TOTAL_SHAPE_ROUNDS} current={roundIndex} label="Rodadas de formas" />
          <span className="round-count">
            {roundIndex + 1} de {TOTAL_SHAPE_ROUNDS}
          </span>
        </div>

        <PromptBubble guide="⭐" text={round.prompt} onRepeat={repeat} />

        {round.type === 'match' ? (
          <div className="shape-reference">
            <span className="shape-reference__label">Igual a esta!</span>
            <span className="shape-reference__glyph" style={{ '--shape-color': round.target.color }}>
              <ShapeGlyph shapeId={round.target.id} color={round.target.color} />
            </span>
          </div>
        ) : null}

        <div className="options-grid" data-cols="3">
          {round.options.map((option) => (
            <OptionTile
              key={option.id}
              status={statuses[option.id] ?? 'idle'}
              disabled={locked}
              onClick={() => choose(option)}
              label={option.name}
              ariaLabel={`Forma ${option.name}`}
              className="shape-option"
            >
              <span className="shape-option__glyph">
                <ShapeGlyph shapeId={option.id} color={option.color} />
              </span>
            </OptionTile>
          ))}
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🔷"
        title="Formas encontradas!"
        message="Círculo, estrela, coração... você conhece todas as formas!"
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Outras brincadeiras"
        seed={17}
      />
    </>
  )
}

function ShapeFit({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [game, setGame] = useState(() => buildFitRound())
  const [placed, setPlaced] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [slotStatus, setSlotStatus] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const mistakesRef = useRef(0)

  useNarration('Leve cada forma para o seu buraquinho! Toque na forma e depois no buraco igual.', {
    delay: 500,
    enabled: !done,
  })

  const selected = SHAPES.find((shape) => shape.id === selectedId) ?? null
  const placedCount = placed.length

  const choosePiece = (shape) => {
    if (placed.includes(shape.id) || done) return
    audioService.playSfx('tap')
    setSelectedId(shape.id)
    setFeedback(null)
    audioService.speak('Agora toque no buraco igual!')
  }

  const chooseSlot = (slotShape) => {
    if (!selected) {
      setFeedback({ status: 'retry', message: 'Primeiro toque em uma forma.' })
      audioService.speak('Primeiro toque em uma forma!')
      audioService.playSfx('wrong')
      return
    }
    if (placed.includes(slotShape.id)) return

    if (selected.id === slotShape.id) {
      const nextPlaced = [...placed, slotShape.id]
      setPlaced(nextPlaced)
      setSelectedId(null)
      setSlotStatus({ [slotShape.id]: 'correct' })
      setFeedback({ status: 'correct', message: `${slotShape.article === 'a' ? 'A' : 'O'} ${slotShape.name.toLowerCase()} encaixou!` })
      audioService.playSfx('success')
      audioService.speak(`Encaixou! ${slotShape.name}!`)
      awardStars(1)
      mistakesRef.current = 0
      later(() => setSlotStatus({}), 700)
      if (nextPlaced.length >= game.slots.length) {
        later(() => {
          finishWorld('formas', 2)
          setDone(true)
        }, 850)
      }
      return
    }

    mistakesRef.current += 1
    audioService.playSfx('wrong')
    setSlotStatus({ [slotShape.id]: 'wrong' })
    if (mistakesRef.current >= 2) {
      setSlotStatus({ [slotShape.id]: 'wrong', [selected.id]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha o buraco brilhante!' })
      audioService.speak('Olha o buraco brilhante! Tente de novo.')
    } else {
      setFeedback({ status: 'retry', message: 'Quase! Olha o formato do buraco.' })
      audioService.speak('Quase! Olha o formato do buraco.')
    }
    later(() => {
      setSlotStatus((previous) => {
        const next = { ...previous }
        delete next[slotShape.id]
        return next
      })
    }, 620)
  }

  const replay = () => {
    setDone(false)
    setGame(buildFitRound())
    setPlaced([])
    setSelectedId(null)
    setSlotStatus({})
    setFeedback(null)
    mistakesRef.current = 0
  }

  return (
    <>
      <div className="game-stage game-stage--top">
        <div className="round-topline">
          <ProgressDots total={game.slots.length} current={placedCount} label="Formas encaixadas" />
          <span className="round-count">
            {placedCount} de {game.slots.length}
          </span>
        </div>

        <PromptBubble
          guide="⭐"
          text="Leve cada forma para o buraco igual!"
          caption={selected ? `Agora toque no buraco ${selected.article === 'a' ? 'da' : 'do'} ${selected.name.toLowerCase()}.` : 'Toque em uma forma e depois no buraco.'}
          onRepeat={() => audioService.speak('Toque em uma forma e depois no buraco igual!')}
        />

        <div className="fit-board" aria-label="Buracos das formas">
          {game.slots.map((slot) => {
            const isFilled = placed.includes(slot.id)
            const status = slotStatus[slot.id] ?? 'idle'
            return (
              <button
                key={slot.id}
                type="button"
                className={`fit-slot ${isFilled ? 'is-filled' : ''} is-${status}`.trim()}
                onClick={() => chooseSlot(slot)}
                aria-label={`Buraco ${slot.article === 'a' ? 'da' : 'do'} ${slot.name}${isFilled ? ', já encaixado' : ''}`}
                disabled={isFilled}
              >
                {isFilled ? (
                  <span className="fit-slot__shape anim-pop">
                    <ShapeGlyph shapeId={slot.id} color={slot.color} />
                  </span>
                ) : (
                  <span className="fit-slot__shape">
                    <ShapeGlyph shapeId={slot.id} variant="hole" />
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="fit-tray" aria-label="Formas para encaixar">
          {game.pieces.map((piece) => {
            if (placed.includes(piece.id)) return null
            return (
              <button
                key={piece.id}
                type="button"
                className={`fit-piece ${selectedId === piece.id ? 'is-selected' : ''}`.trim()}
                onClick={() => choosePiece(piece)}
                aria-label={`Forma ${piece.name}`}
                aria-pressed={selectedId === piece.id}
              >
                <span className="fit-piece__shape">
                  <ShapeGlyph shapeId={piece.id} color={piece.color} />
                </span>
                <span className="fit-piece__name">{piece.name}</span>
              </button>
            )
          })}
          {placedCount >= game.pieces.length ? <span className="fit-tray__empty">🎉</span> : null}
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🧩"
        title="Encaixou tudo!"
        message="Cada forma encontrou seu buraquinho. Que inteligência!"
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Outras brincadeiras"
        seed={21}
      />
    </>
  )
}

export default function Shapes() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('menu')
  useStartWorld('formas')

  const choose = (nextMode) => {
    audioService.playSfx('pop')
    setMode(nextMode)
  }

  return (
    <div className="game-page shapes-page" style={{ '--world-light': '#ffecdc' }}>
      <TopBar title="Mundo das Formas" emoji="🔷" backTo="/mundos" />
      <div className="game-content">
        {mode === 'menu' ? <ShapesMenu onChoose={choose} /> : null}
        {mode === 'quiz' ? <ShapeQuiz onExit={() => setMode('menu')} /> : null}
        {mode === 'fit' ? <ShapeFit onExit={() => setMode('menu')} /> : null}
      </div>
    </div>
  )
}
