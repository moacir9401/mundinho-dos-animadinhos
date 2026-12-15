import { useMemo, useRef, useState } from 'react'
import { buildSortingRound } from './colorGame.js'
import { useApp } from '../../app/AppProvider.jsx'
import { characterForWorld } from '../../data/worlds.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import FeedbackBanner from '../../components/games/FeedbackBanner.jsx'
import Celebration from '../../components/animations/Celebration.jsx'

const INSTRUCTION = 'Vamos separar os objetos por cor! Toque em um objeto e depois na cesta da cor certa.'

export default function ColorSorting({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [game, setGame] = useState(() => buildSortingRound())
  const [placed, setPlaced] = useState({})
  const [selectedId, setSelectedId] = useState(null)
  const [basketStatus, setBasketStatus] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const mistakesRef = useRef(0)

  useNarration(INSTRUCTION, { delay: 550, enabled: !done })

  const placedCount = useMemo(
    () => game.items.filter((item) => placed[item.id]).length,
    [game.items, placed],
  )
  const selected = game.items.find((item) => item.id === selectedId && !placed[item.id]) ?? null

  const total = game.items.length

  const chooseItem = (item) => {
    if (done) return
    setSelectedId(item.id)
    setFeedback(null)
    audioService.playSfx('tap')
    audioService.speak('Agora toque na cesta da cor certa!')
  }

  const chooseBasket = (color) => {
    if (done) return
    if (!selected) {
      setFeedback({ status: 'retry', message: 'Primeiro toque em um objeto.' })
      audioService.speak('Primeiro toque em um objeto!')
      audioService.playSfx('wrong')
      return
    }

    if (selected.colorId === color.id) {
      const nextPlaced = { ...placed, [selected.id]: true }
      setPlaced(nextPlaced)
      setSelectedId(null)
      setBasketStatus({ [color.id]: 'correct' })
      setFeedback({ status: 'correct', message: `${color.name}! Muito bem!` })
      audioService.playSfx('success')
      audioService.speak(`${color.name}! Muito bem!`)
      awardStars(1)
      mistakesRef.current = 0
      later(() => setBasketStatus({}), 700)

      if (Object.keys(nextPlaced).length >= total) {
        later(() => {
          finishWorld('cores', 2)
          setDone(true)
        }, 850)
      }
      return
    }

    mistakesRef.current += 1
    audioService.playSfx('wrong')
    setBasketStatus({ [color.id]: 'wrong' })
    if (mistakesRef.current >= 2) {
      const correctColorId = selected.colorId
      setFeedback({ status: 'hint', message: 'Olha a cesta brilhante!' })
      setBasketStatus({ [color.id]: 'wrong', [correctColorId]: 'hint' })
      audioService.speak('Olha a dica brilhante! Tenta de novo.')
    } else {
      setFeedback({ status: 'retry', message: 'Quase! Olha a cor do objeto.' })
      audioService.speak('Quase! Olha a cor do objeto.')
    }
    later(() => {
      setBasketStatus((previous) => {
        const next = { ...previous }
        delete next[color.id]
        return next
      })
    }, 620)
  }

  const replay = () => {
    setDone(false)
    setGame(buildSortingRound())
    setPlaced({})
    setSelectedId(null)
    setBasketStatus({})
    setFeedback(null)
    mistakesRef.current = 0
  }

  const repeat = () => audioService.speak(INSTRUCTION)

  return (
    <>
      <div className="game-stage game-stage--top">
        <div className="round-topline">
          <ProgressDots total={total} current={placedCount} label="Objetos separados" />
          <span className="round-count">
            {placedCount} de {total}
          </span>
        </div>

        <PromptBubble
          guide="⭐"
          character={characterForWorld('cores')}
          text="Separe os objetos por cor!"
          caption={selected ? 'Agora toque na cesta da cor certa.' : 'Toque em um objeto e depois na cesta.'}
          onRepeat={repeat}
        />

        <div className="sort-tray" aria-label="Objetos para separar">
          {game.items.map((item) =>
            placed[item.id] ? null : (
              <button
                key={item.id}
                type="button"
                className={`sort-object ${selected?.id === item.id ? 'is-selected' : ''}`}
                onClick={() => chooseItem(item)}
                aria-label={`Separar ${item.name}`}
                aria-pressed={selected?.id === item.id}
              >
                <span className="sort-object__emoji" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="sort-object__name">{item.name}</span>
              </button>
            ),
          )}
          {placedCount >= total ? (
            <span className="sort-tray__empty" aria-hidden="true">
              🎉
            </span>
          ) : null}
        </div>

        <div className="sort-baskets">
          {game.colors.map((color) => {
            const status = basketStatus[color.id] ?? 'idle'
            const inBasket = game.items.filter((item) => placed[item.id] && item.colorId === color.id)
            return (
              <button
                key={color.id}
                type="button"
                className={`sort-basket is-${status}`}
                style={{ '--basket-color': color.hex, '--basket-dark': color.dark, '--basket-light': color.light }}
                onClick={() => chooseBasket(color)}
                aria-label={`Cesta ${color.name}`}
              >
                <span className="sort-basket__label">{color.name}</span>
                <span className="sort-basket__rim" aria-hidden="true" />
                <span className="sort-basket__body" aria-hidden="true">
                  <span className="sort-basket__emoji">🧺</span>
                  <span className="sort-basket__items">
                    {inBasket.map((item) => (
                      <span key={item.id} className="sort-basket__chip">
                        {item.emoji}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="sort-basket__swatch" aria-hidden="true" />
              </button>
            )
          })}
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🧺"
        title="Tudo separadinho!"
        message="Cada objeto foi para a cesta da cor certa. Que capricho!"
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Outras brincadeiras"
        seed={5}
      />
    </>
  )
}
