import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ShoppingBasket, Star } from 'lucide-react'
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
import CharacterAvatar from '../../components/characters/CharacterAvatar.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import { buildFruitRounds } from './adventureGame.js'
import './Adventures.css'

const FRIEND_ARTICLE = { coelhinha: 'A', dino: 'O', pintinho: 'O' }

export default function FruitParty() {
  const navigate = useNavigate()
  const { awardStars, finishAdventure } = useApp()
  const { later } = useTimeouts()
  useStartWorld('aventuras')

  const [rounds, setRounds] = useState(() => buildFruitRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [collected, setCollected] = useState([])
  const [wrongFruits, setWrongFruits] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const friend = CHARACTERS_BY_ID[round.friendId]
  const article = FRIEND_ARTICLE[round.friendId] ?? 'A'
  const request = `${article} ${friend.name} quer ${round.fruit.name.toLowerCase()}!`
  const hadHint = wrongFruits.length >= 2

  useNarration(request, { delay: 520, enabled: !done })

  const repeat = () => {
    audioService.speak(`${request} Toque na fruta certa para encher a cesta!`)
  }

  const chooseFruit = (fruit) => {
    if (done || wrongFruits.includes(fruit.id)) return
    if (fruit.id === round.fruit.id) {
      const nextCollected = [...collected, round.fruit]
      setCollected(nextCollected)
      setFeedback({ status: 'correct', message: `Isso! ${round.fruit.name} na cesta!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${round.fruit.name}!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishAdventure('festa-das-frutas', 3)
          setDone(true)
          return
        }
        setRoundIndex((current) => current + 1)
        setWrongFruits([])
        setFeedback(null)
      }, 1400)
      return
    }

    const nextWrong = [...wrongFruits, fruit.id]
    setWrongFruits(nextWrong)
    audioService.playSfx('wrong')
    if (nextWrong.length >= 2) {
      setFeedback({ status: 'hint', message: `Olha a fruta brilhante: ${round.fruit.name}!` })
      audioService.speak(`Olha a fruta brilhante! É ${round.fruit.name}.`)
    } else {
      setFeedback({ status: 'retry', message: 'Quase! Olhe bem a fruta.' })
      audioService.speak('Quase! Olhe bem a fruta.')
    }
  }

  const replay = () => {
    setDone(false)
    setRounds(buildFruitRounds())
    setRoundIndex(0)
    setCollected([])
    setWrongFruits([])
    setFeedback(null)
  }

  return (
    <div className="game-page adventures-page party-page" style={{ '--world-light': '#ffe4ec' }}>
      <TopBar title="A festa das frutas" emoji="🍓" backTo="/aventuras" backLabel="Voltar para as aventuras" />
      <div className="game-content adventures-content">
        <div className="game-stage game-stage--top">
          <div className="round-topline">
            <ProgressDots total={rounds.length} current={roundIndex} label="Rodadas da festa das frutas" />
            <span className="round-count">
              {roundIndex + 1} de {rounds.length}
            </span>
          </div>

          <PromptBubble
            character={friend}
            text={request}
            caption="Toque na fruta certa para encher a cesta."
            onRepeat={repeat}
          />

          <div className="party-scene">
            <div className="party-friend">
              <span className="party-friend__avatar">
                <CharacterAvatar character={friend} size="lg" decorative />
              </span>
              <span className="party-friend__tag">
                <Star size={15} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                Pedido especial
              </span>
              <p className="party-friend__request">{request}</p>
            </div>

            <div className="party-basket" aria-label={`Cesta com ${collected.length} frutas`}>
              <div className="party-basket__header">
                <ShoppingBasket size={20} strokeWidth={2.4} aria-hidden="true" />
                <span>Cesta da festa</span>
                <span className="party-basket__count">{collected.length}/{rounds.length}</span>
              </div>
              <div className="party-basket__items">
                {rounds.map((item, index) => (
                  <span
                    key={item.id}
                    className={`party-basket__slot ${index < collected.length ? 'is-filled' : ''}`.trim()}
                    aria-hidden="true"
                  >
                    {index < collected.length ? collected[index].emoji : '·'}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="fruit-grid" role="group" aria-label="Escolher uma fruta">
            {round.options.map((fruit) => {
              const isWrong = wrongFruits.includes(fruit.id)
              const isHint = !isWrong && hadHint && fruit.id === round.fruit.id
              return (
                <button
                  key={fruit.id}
                  type="button"
                  className={`fruit-card ${isWrong ? 'is-wrong' : ''} ${isHint ? 'is-hint' : ''}`.trim()}
                  style={{ '--fruit-color': fruit.color }}
                  onClick={() => chooseFruit(fruit)}
                  disabled={isWrong || done}
                  aria-label={`Fruta ${fruit.name}`}
                >
                  <span className="fruit-card__emoji" aria-hidden="true">
                    {fruit.emoji}
                  </span>
                  <span className="fruit-card__name">{fruit.name}</span>
                  {isWrong ? (
                    <span className="fruit-card__mark" aria-hidden="true">
                      ✕
                    </span>
                  ) : isHint ? (
                    <span className="fruit-card__mark fruit-card__mark--hint" aria-hidden="true">
                      <Star size={15} fill="currentColor" strokeWidth={0} />
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="feedback-slot">
            <FeedbackBanner status={feedback?.status} message={feedback?.message} />
          </div>

          <p className="adventure-tip">
            <Check size={16} strokeWidth={3} aria-hidden="true" /> Escolha uma fruta por vez. A cesta está esperando!
          </p>
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🍓"
        title="A festa está pronta!"
        message="Você encheu a cesta com as frutas que a turma pediu. Que festa linda!"
        stars={3}
        onReplay={replay}
        onExit={() => navigate('/aventuras')}
        exitLabel="Outras aventuras"
        seed={43}
      />
    </div>
  )
}
