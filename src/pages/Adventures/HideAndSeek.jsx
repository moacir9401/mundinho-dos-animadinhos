import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Sparkles, Star } from 'lucide-react'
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
import { HIDE_SPOTS, buildHideRounds } from './adventureGame.js'
import './Adventures.css'

export default function HideAndSeek() {
  const navigate = useNavigate()
  const { awardStars, finishAdventure } = useApp()
  const { later } = useTimeouts()
  useStartWorld('aventuras')

  const [rounds, setRounds] = useState(() => buildHideRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [found, setFound] = useState(false)
  const [wrongSpots, setWrongSpots] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const friend = CHARACTERS_BY_ID[round.friendId]
  const correctSpot = HIDE_SPOTS.find((spot) => spot.id === round.spotId)
  const hadHint = wrongSpots.length >= 2

  useNarration(`Onde está o ${friend.name}? Procure na floresta!`, {
    delay: 500,
    enabled: !found && !done,
  })

  const repeat = () => {
    if (found) {
      audioService.speak(`Achou o ${friend.name}! Muito bem!`)
    } else {
      audioService.speak(`Onde está o ${friend.name}? Toque nos esconderijos!`)
    }
  }

  const chooseSpot = (spot) => {
    if (found || done) return
    if (spot.id === round.spotId) {
      setFound(true)
      setFeedback({ status: 'correct', message: `Achou o ${friend.name}!` })
      audioService.playSfx('success')
      audioService.speak(`Achou! O ${friend.name} estava na ${spot.label}!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishAdventure('esconde-esconde', 3)
          setDone(true)
          return
        }
        setRoundIndex((current) => current + 1)
        setFound(false)
        setWrongSpots([])
        setFeedback(null)
      }, 1700)
      return
    }

    const nextWrong = wrongSpots.includes(spot.id) ? wrongSpots : [...wrongSpots, spot.id]
    setWrongSpots(nextWrong)
    audioService.playSfx('wrong')
    if (nextWrong.length >= 2) {
      setFeedback({ status: 'hint', message: `Olha o brilho na ${correctSpot.label}!` })
      audioService.speak(`Olha o brilho! O ${friend.name} pode estar na ${correctSpot.label}.`)
    } else {
      setFeedback({ status: 'retry', message: 'Nada aqui… tente outro lugar!' })
      audioService.speak('Nada aqui! Tente outro lugar.')
    }
  }

  const replay = () => {
    setDone(false)
    setRounds(buildHideRounds())
    setRoundIndex(0)
    setFound(false)
    setWrongSpots([])
    setFeedback(null)
  }

  return (
    <div className="game-page adventures-page hide-page" style={{ '--world-light': '#defaf4' }}>
      <TopBar title="Esconde-esconde" emoji="🌳" backTo="/aventuras" backLabel="Voltar para as aventuras" />
      <div className="game-content adventures-content">
        <div className="game-stage game-stage--top">
          <div className="round-topline">
            <ProgressDots
              total={rounds.length}
              current={found ? roundIndex + 1 : roundIndex}
              label="Rodadas do esconde-esconde"
            />
            <span className="round-count">
              {roundIndex + 1} de {rounds.length}
            </span>
          </div>

          <PromptBubble
            character={friend}
            text={found ? `Achou o ${friend.name}!` : `Onde está o ${friend.name}?`}
            caption={found ? 'Que olho bom! Vamos achar o próximo amigo.' : 'Toque em um esconderijo da floresta.'}
            onRepeat={repeat}
          />

          <div className="hide-scene">
            <div className="hide-scene__sky" aria-hidden="true">
              <span className="hide-scene__sun">☀️</span>
              <span className="hide-scene__cloud hide-scene__cloud--1" />
              <span className="hide-scene__cloud hide-scene__cloud--2" />
            </div>
            <div className="hide-scene__hill hide-scene__hill--back" aria-hidden="true" />
            <div className="hide-scene__hill hide-scene__hill--front" aria-hidden="true" />

            <div className="hide-spots" aria-label="Esconderijos da floresta">
              {round.options.map((spot) => {
                const isWrong = wrongSpots.includes(spot.id)
                const isFound = found && spot.id === round.spotId
                const isHint = !found && hadHint && spot.id === round.spotId
                return (
                  <button
                    key={spot.id}
                    type="button"
                    className={`hide-spot ${isWrong ? 'is-wrong' : ''} ${isFound ? 'is-found' : ''} ${isHint ? 'is-hint' : ''}`.trim()}
                    onClick={() => chooseSpot(spot)}
                    disabled={found || isWrong}
                    aria-label={
                      isFound
                        ? `${spot.label} com o ${friend.name} escondido`
                        : `Procurar na ${spot.label}`
                    }
                  >
                    <span className="hide-spot__emoji" aria-hidden="true">
                      {spot.emoji}
                    </span>
                    <span className="hide-spot__label">{spot.label}</span>
                    {isFound ? (
                      <span className="hide-spot__friend anim-pop">
                        <CharacterAvatar character={friend} size="md" decorative />
                        <span className="hide-spot__name">{friend.name}</span>
                        <span className="hide-spot__check" aria-hidden="true">
                          <Check size={16} strokeWidth={3} />
                        </span>
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>

            <div className="hide-scene__finds" aria-live="polite">
              {Array.from({ length: rounds.length }, (_, index) => (
                <span
                  key={index}
                  className={`hide-find ${index < roundIndex || (index === roundIndex && found) ? 'is-done' : ''}`.trim()}
                >
                  {index < roundIndex || (index === roundIndex && found) ? (
                    <Star size={17} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                  ) : (
                    <Sparkles size={16} strokeWidth={2.2} aria-hidden="true" />
                  )}
                </span>
              ))}
              <span className="hide-scene__find-text">
                {found ? 'Amigo encontrado!' : 'Quem está escondido?'}
              </span>
            </div>
          </div>

          <div className="feedback-slot">
            <FeedbackBanner status={feedback?.status} message={feedback?.message} />
          </div>
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🌳"
        title="Todos encontrados!"
        message="Você achou os três amigos na floresta. Que aventureiro!"
        stars={3}
        onReplay={replay}
        onExit={() => navigate('/aventuras')}
        exitLabel="Outras aventuras"
        seed={41}
      />
    </div>
  )
}
