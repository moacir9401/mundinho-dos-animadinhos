import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RotateCcw, Star } from 'lucide-react'
import { buildMemoryDeck, MEMORY_LEVELS } from './memoryGame.js'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import './Memory.css'

export default function Memory() {
  const navigate = useNavigate()
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  useStartWorld('memoria')

  const [levelIndex, setLevelIndex] = useState(0)
  const [cards, setCards] = useState(() => buildMemoryDeck(MEMORY_LEVELS[0].pairs))
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)
  const [complete, setComplete] = useState(false)
  const mistakeTimer = useRef(null)

  const level = MEMORY_LEVELS[levelIndex]
  const pairsFound = matched.length
  const totalPairs = level.pairs
  const columns = levelIndex === 0 ? 3 : 4

  useNarration(
    complete
      ? 'Muito bem! Você encontrou todos os pares!'
      : 'Vamos encontrar os pares! Vire duas cartas.',
    { delay: 500, enabled: !complete },
  )

  const startLevel = (nextIndex) => {
    setLevelIndex(nextIndex)
    setCards(buildMemoryDeck(MEMORY_LEVELS[nextIndex].pairs))
    setFlipped([])
    setMatched([])
    setMoves(0)
    setLocked(false)
    setComplete(false)
    if (mistakeTimer.current) window.clearTimeout(mistakeTimer.current)
  }

  const restart = () => {
    audioService.playSfx('tap')
    startLevel(levelIndex)
    audioService.speak('Vamos começar de novo!')
  }

  const flipCard = (card) => {
    if (locked || complete) return
    if (flipped.includes(card.id) || matched.includes(card.animalId)) return

    audioService.playSfx('flip')
    audioService.speak(card.animal.name, { interrupt: true })
    const nextFlipped = [...flipped, card.id]
    setFlipped(nextFlipped)

    if (nextFlipped.length < 2) return

    const [firstId, secondId] = nextFlipped
    const first = cards.find((item) => item.id === firstId)
    const second = cards.find((item) => item.id === secondId)
    setMoves((current) => current + 1)
    setLocked(true)

    if (first.animalId === second.animalId) {
      later(() => {
        const nextMatched = [...matched, first.animalId]
        setMatched(nextMatched)
        setFlipped([])
        setLocked(false)
        audioService.playSfx('match')
        audioService.speak(`Muito bem! ${first.animal.name}!`)
        awardStars(1)
        if (nextMatched.length >= cards.length / 2) {
          later(() => {
            if (levelIndex === MEMORY_LEVELS.length - 1) {
              finishWorld('memoria', 2)
            }
            setComplete(true)
          }, 650)
        }
      }, 700)
      return
    }

    audioService.playSfx('wrong')
    mistakeTimer.current = later(() => {
      setFlipped([])
      setLocked(false)
    }, 1000)
  }

  const nextStep = () => {
    if (levelIndex < MEMORY_LEVELS.length - 1) {
      startLevel(levelIndex + 1)
    } else {
      startLevel(0)
    }
  }

  return (
    <div className="game-page memory-page" style={{ '--world-light': '#e7eaff' }}>
      <TopBar title="Mundo da Memória" emoji="🃏" backTo="/mundos" />
      <div className="game-content">
        <div className="game-stage game-stage--top">
          <div className="memory-toolbar">
            <div className="memory-toolbar__level">
              <span className="memory-toolbar__stars" aria-hidden="true">
                {MEMORY_LEVELS.map((item, index) => (
                  <Star
                    key={item.id}
                    size={16}
                    strokeWidth={2.2}
                    fill={index <= levelIndex ? 'currentColor' : 'none'}
                    className={index <= levelIndex ? 'is-filled' : ''}
                  />
                ))}
              </span>
              <span>
                {level.label} · {pairsFound}/{totalPairs} pares
              </span>
            </div>
            <button type="button" className="memory-restart" onClick={restart} aria-label="Recomeçar o jogo">
              <RotateCcw size={19} strokeWidth={2.6} aria-hidden="true" />
              Recomeçar
            </button>
          </div>

          <PromptBubble
            guide="⭐"
            text="Encontre os pares de animais!"
            caption={locked ? 'Olhe bem as cartas…' : 'Vire duas cartas por vez.'}
            onRepeat={() => audioService.speak('Encontre os pares de animais! Vire duas cartas por vez.')}
          />

          <div className="memory-meta">
            <span>Tentativas: {moves}</span>
            <span className="memory-meta__dot" aria-hidden="true">•</span>
            <span>
              Fase {levelIndex + 1} de {MEMORY_LEVELS.length}
            </span>
          </div>

          <div
            className={`memory-grid ${levelIndex === 0 ? 'memory-grid--three' : ''}`.trim()}
            style={{ '--memory-cols': columns }}
            aria-label="Cartas do jogo da memória"
          >
            {cards.map((card) => {
              const isMatched = matched.includes(card.animalId)
              const isFlipped = flipped.includes(card.id) || isMatched
              return (
                <button
                  key={card.id}
                  type="button"
                  className={`memory-card ${isFlipped ? 'is-flipped' : ''} ${isMatched ? 'is-matched' : ''}`.trim()}
                  onClick={() => flipCard(card)}
                  disabled={isMatched || locked}
                  aria-label={
                    isMatched
                      ? `${card.animal.name}, par encontrado`
                      : isFlipped
                        ? `${card.animal.name}, carta virada`
                        : 'Carta virada para baixo'
                  }
                >
                  <span className="memory-card__inner">
                    <span className="memory-card__face memory-card__back" aria-hidden="true">
                      <span className="memory-card__back-star">⭐</span>
                      <span className="memory-card__back-dots">✦ ✦ ✦</span>
                    </span>
                    <span className="memory-card__face memory-card__front">
                      <span className="memory-card__emoji" aria-hidden="true">
                        {card.animal.emoji}
                      </span>
                      <span className="memory-card__name">{card.animal.name}</span>
                      {isMatched ? <span className="memory-card__check">✓</span> : null}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <Celebration
        open={complete}
        emoji="🧠"
        title={levelIndex === MEMORY_LEVELS.length - 1 ? 'Memória de ouro!' : 'Muitos pares!'}
        message={
          levelIndex === MEMORY_LEVELS.length - 1
            ? 'Você encontrou todos os pares e completou o jogo da memória!'
            : 'Você achou todos os pares desta fase. Quer mais cartas?'
        }
        stars={3}
        onReplay={nextStep}
        replayLabel={levelIndex === MEMORY_LEVELS.length - 1 ? 'Jogar de novo' : 'Quero mais pares!'}
        onExit={() => navigate('/mundos')}
        seed={25 + levelIndex}
      />
    </div>
  )
}
