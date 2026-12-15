import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Home, Star } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import FeedbackBanner from '../../components/games/FeedbackBanner.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import { TOYS, TOY_BOXES, allToysPlaced, buildToyOrder } from './adventureGame.js'
import './Adventures.css'

const INSTRUCTION = 'Toque em um brinquedo e depois na caixa certa.'

export default function ToyHouse() {
  const navigate = useNavigate()
  const { awardStars, finishAdventure } = useApp()
  const { later } = useTimeouts()
  useStartWorld('aventuras')

  const [toys, setToys] = useState(() => buildToyOrder())
  const [placed, setPlaced] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [boxStatus, setBoxStatus] = useState({})
  const [mistakes, setMistakes] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)

  const selected = TOYS.find((toy) => toy.id === selectedId) ?? null
  const placedToys = TOYS.filter((toy) => placed.includes(toy.id))
  const remaining = toys.filter((toy) => !placed.includes(toy.id))

  useNarration(INSTRUCTION, { delay: 520, enabled: !done })

  const chooseToy = (toy) => {
    if (placed.includes(toy.id) || done) return
    audioService.playSfx('tap')
    setSelectedId(toy.id)
    setFeedback(null)
    audioService.speak(`${toy.name}! Agora toque na caixa.`)
  }

  const chooseBox = (box) => {
    if (done) return
    if (!selected) {
      audioService.playSfx('wrong')
      setFeedback({ status: 'retry', message: 'Primeiro toque em um brinquedo.' })
      audioService.speak('Primeiro toque em um brinquedo, depois na caixa.')
      return
    }
    if (placed.includes(selected.id)) return

    if (selected.boxId === box.id) {
      const nextPlaced = [...placed, selected.id]
      setPlaced(nextPlaced)
      setSelectedId(null)
      setMistakes(0)
      setBoxStatus({ [box.id]: 'correct' })
      setFeedback({ status: 'correct', message: `${selected.name} guardado!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${selected.name} na caixa de ${box.label.toLowerCase()}!`)
      awardStars(1)
      later(() => setBoxStatus({}), 700)
      if (allToysPlaced(nextPlaced)) {
        later(() => {
          finishAdventure('casinha-dos-brinquedos', 3)
          setDone(true)
        }, 850)
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setBoxStatus({ [box.id]: 'wrong', [selected.boxId]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha a caixa brilhante!' })
      audioService.speak('Olha a caixa brilhante! Tente de novo.')
    } else {
      setBoxStatus({ [box.id]: 'wrong' })
      setFeedback({ status: 'retry', message: 'Essa não é a caixa certa.' })
      audioService.speak('Quase! Olhe o desenho da caixa.')
    }
    later(() => {
      setBoxStatus((previous) => {
        const next = { ...previous }
        delete next[box.id]
        return next
      })
    }, 650)
  }

  const replay = () => {
    setDone(false)
    setToys(buildToyOrder())
    setPlaced([])
    setSelectedId(null)
    setBoxStatus({})
    setMistakes(0)
    setFeedback(null)
  }

  return (
    <div className="game-page adventures-page toy-page" style={{ '--world-light': '#e9ecff' }}>
      <TopBar title="A casinha dos brinquedos" emoji="🧸" backTo="/aventuras" backLabel="Voltar para as aventuras" />
      <div className="game-content adventures-content">
        <div className="game-stage game-stage--top">
          <PromptBubble
            text="Guarde cada brinquedo na caixa certa!"
            caption={
              selected
                ? `Agora toque na caixa de ${TOY_BOXES.find((box) => box.id === selected.boxId)?.label.toLowerCase() ?? 'brinquedos'}.`
                : 'Primeiro toque no brinquedo, depois na caixa.'
            }
            onRepeat={() => audioService.speak(`${INSTRUCTION} Cada brinquedo tem uma caixa.`)}
          />

          <div className="toy-house">
            <div className="toy-house__roof" aria-hidden="true">
              <span>🏠</span>
              <strong>A casinha dos brinquedos</strong>
              <span className="toy-house__sun" aria-hidden="true">☀️</span>
            </div>

            <div className="toy-boxes" aria-label="Caixas de brinquedos">
              {TOY_BOXES.map((box) => {
                const items = placedToys.filter((toy) => toy.boxId === box.id)
                const status = boxStatus[box.id] ?? 'idle'
                return (
                  <button
                    key={box.id}
                    type="button"
                    className={`toy-box is-${status}`.trim()}
                    style={{ '--box-color': box.color, '--box-dark': box.dark }}
                    onClick={() => chooseBox(box)}
                    aria-label={`Caixa de ${box.label}, ${items.length} brinquedo${items.length === 1 ? '' : 's'}`}
                  >
                    <span className="toy-box__lid" aria-hidden="true" />
                    <span className="toy-box__label">
                      <span className="toy-box__emoji" aria-hidden="true">
                        {box.emoji}
                      </span>
                      {box.label}
                    </span>
                    <span className="toy-box__items">
                      {items.length ? (
                        items.map((toy) => (
                          <span key={toy.id} className="toy-box__toy anim-pop" aria-hidden="true">
                            {toy.emoji}
                          </span>
                        ))
                      ) : (
                        <span className="toy-box__empty">vazia</span>
                      )}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="toy-tray" aria-label="Brinquedos para guardar">
              {remaining.length ? (
                remaining.map((toy) => (
                  <button
                    key={toy.id}
                    type="button"
                    className={`toy-piece ${selectedId === toy.id ? 'is-selected' : ''}`.trim()}
                    onClick={() => chooseToy(toy)}
                    aria-pressed={selectedId === toy.id}
                    aria-label={`Brinquedo ${toy.name}`}
                  >
                    <span className="toy-piece__emoji" aria-hidden="true">
                      {toy.emoji}
                    </span>
                    <span className="toy-piece__name">{toy.name}</span>
                  </button>
                ))
              ) : (
                <span className="toy-tray__empty">
                  <Check size={24} strokeWidth={3} aria-hidden="true" /> Tudo guardado!
                </span>
              )}
            </div>
          </div>

          <div className="toy-footer">
            <span className="toy-footer__progress">
              <Star size={17} fill="currentColor" strokeWidth={0} aria-hidden="true" />
              {placed.length} de {TOYS.length} guardados
            </span>
            <span className="toy-footer__hint">
              <Home size={17} strokeWidth={2.4} aria-hidden="true" />
              Cada brinquedo tem seu lugar.
            </span>
          </div>

          <div className="feedback-slot">
            <FeedbackBanner status={feedback?.status} message={feedback?.message} />
          </div>
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🧸"
        title="Casinha arrumada!"
        message="Todos os brinquedos foram para as caixas certas. A casinha ficou linda!"
        stars={3}
        onReplay={replay}
        onExit={() => navigate('/aventuras')}
        exitLabel="Outras aventuras"
        seed={47}
      />
    </div>
  )
}
