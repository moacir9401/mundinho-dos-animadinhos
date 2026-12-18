import { useState } from 'react'
import { useApp } from '../../../app/AppProvider.jsx'
import { CHARACTERS_BY_ID } from '../../../data/characters.js'
import { useNarration } from '../../../hooks/useNarration.js'
import { useTimeouts } from '../../../hooks/useTimeouts.js'
import { audioService } from '../../../services/audio/audioService.js'
import PromptBubble from '../../../components/common/PromptBubble.jsx'
import ProgressDots from '../../../components/common/ProgressDots.jsx'
import FeedbackBanner from '../../../components/games/FeedbackBanner.jsx'
import Celebration from '../../../components/animations/Celebration.jsx'
import CharacterAvatar from '../../../components/characters/CharacterAvatar.jsx'
import { useIdleNudge } from '../useIdleNudge.js'
import { ACADEMY_MEMORY_LEVELS, buildAcademyMemoryDeck } from '../academyGames.js'

export default function MemoriaGame({ game, level, onExit, onReplayStart }) {
  const { awardStars, finishAcademy } = useApp()
  const { later } = useTimeouts()
  const character = CHARACTERS_BY_ID[game.characterId]
  const config = ACADEMY_MEMORY_LEVELS[level] ?? ACADEMY_MEMORY_LEVELS[1]
  const [deck, setDeck] = useState(() => buildAcademyMemoryDeck(level))
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [peek, setPeek] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)
  const [nudged, setNudged] = useState(false)

  const pairsTotal = deck.length / 2
  const pairsFound = matched.length / 2
  const complete = matched.length >= deck.length

  useNarration(game.speech, { delay: 480, enabled: !done })

  const findHintPair = () => {
    const unmatched = deck.filter((card) => !matched.includes(card.id))
    if (!unmatched.length) return []
    const first = unmatched[0]
    const partner = unmatched.find(
      (card) => card.id !== first.id && card.characterId === first.characterId,
    )
    return partner ? [first.id, partner.id] : []
  }

  const showPeek = () => {
    if (locked || done || complete || flipped.length > 0 || peek.length > 0) return
    if (mistakes < 2) setMistakes(2)
    const pair = findHintPair()
    if (!pair.length) return
    setNudged(true)
    setPeek(pair)
    setFeedback({ status: 'hint', message: 'Olha duas cartas iguais. Lembre onde estão!' })
    audioService.speak('Olha duas cartas iguais. Lembre onde elas estão.')
    later(() => {
      setPeek([])
      setNudged(false)
      setFeedback((current) => (current?.status === 'hint' ? null : current))
    }, 1700)
  }

  useIdleNudge(showPeek, { enabled: !done && !locked && !complete })

  const repeat = () => audioService.speak(game.speech)

  const chooseCard = (card) => {
    if (locked || done || complete || peek.length > 0) return
    if (matched.includes(card.id) || flipped.includes(card.id)) return
    setNudged(false)
    audioService.playSfx('flip')
    const nextFlipped = [...flipped, card.id]
    setFlipped(nextFlipped)
    if (nextFlipped.length < 2) {
      setFeedback(null)
      return
    }

    setLocked(true)
    const [firstId, secondId] = nextFlipped
    const first = deck.find((item) => item.id === firstId)
    const second = deck.find((item) => item.id === secondId)

    if (first && second && first.characterId === second.characterId) {
      const nextMatched = [...matched, firstId, secondId]
      setMatched(nextMatched)
      setFlipped([])
      setMistakes(0)
      audioService.playSfx('match')
      const message = `Muito bem! Você encontrou o par do ${first.character.name}!`
      setFeedback({ status: 'correct', message })
      audioService.speak(message)
      awardStars(1)

      if (nextMatched.length >= deck.length) {
        setFeedback({ status: 'correct', message: 'Todos os pares encontrados! Muito bem!' })
        audioService.playSfx('success')
        audioService.speak('Muito bem! Você encontrou todos os pares dos Animadinhos!')
        later(() => {
          finishAcademy(game.id, level, 3)
          setDone(true)
        }, 1500)
        return
      }
      later(() => {
        setLocked(false)
        setFeedback((current) => (current?.status === 'correct' ? null : current))
      }, 900)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    const message = 'Essas não são iguais. Vamos tentar mais uma vez?'
    setFeedback({ status: 'retry', message })
    audioService.speak('Essas cartas não são iguais. Olhe com calma e tente de novo.')
    later(() => {
      setFlipped([])
      setLocked(false)
      if (nextMistakes >= 2) {
        const pair = findHintPair()
        if (pair.length) {
          setPeek(pair)
          setFeedback({ status: 'hint', message: 'Olha duas cartas iguais. Lembre onde estão!' })
          audioService.speak('Olha duas cartas iguais. Lembre onde elas estão.')
          later(() => {
            setPeek([])
            setFeedback((current) => (current?.status === 'hint' ? null : current))
          }, 1700)
        }
      } else {
        setFeedback((current) => (current?.status === 'retry' ? null : current))
      }
    }, 1250)
  }

  const replay = () => {
    onReplayStart?.()
    setDeck(buildAcademyMemoryDeck(level))
    setFlipped([])
    setMatched([])
    setPeek([])
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
    setNudged(false)
  }

  return (
    <>
      <div className="game-stage skill-game academy-game" style={{ '--academy-accent': game.color }}>
        <div className="round-topline">
          <ProgressDots total={pairsTotal} current={pairsFound} label="Pares encontrados" />
          <span className="round-count">
            {pairsFound} de {pairsTotal} pares
          </span>
        </div>

        <PromptBubble
          character={character}
          text="Vire duas cartas e encontre os pares dos Animadinhos."
          caption="Olhe bem onde cada amigo está escondido."
          onRepeat={repeat}
        />

        <div
          className={`academy-memory ${nudged ? 'is-nudged' : ''}`.trim()}
          style={{ '--memory-cols': config.columns }}
          aria-label="Cartas da memória"
        >
          {deck.map((card) => {
            const isMatched = matched.includes(card.id)
            const faceUp = isMatched || flipped.includes(card.id) || peek.includes(card.id)
            return (
              <button
                key={card.id}
                type="button"
                className={`academy-memory-card ${faceUp ? 'is-up' : ''} ${
                  isMatched ? 'is-matched' : ''
                }`.trim()}
                style={{
                  '--card-color': card.character.color,
                  '--card-light': card.character.light,
                }}
                onClick={() => chooseCard(card)}
                disabled={locked || done || isMatched}
                aria-label={
                  faceUp ? `${card.character.name}${isMatched ? ', par encontrado' : ''}` : 'Carta virada. Toque para virar.'
                }
              >
                <span className="academy-memory-card__inner">
                  <span className="academy-memory-card__back" aria-hidden="true">
                    🎓
                  </span>
                  <span className="academy-memory-card__front">
                    <CharacterAvatar character={card.character} size="md" decorative />
                  </span>
                </span>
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
        emoji={game.celebration.emoji}
        title={game.celebration.title}
        message={game.celebration.message}
        stars={3}
        seed={game.title.length * 29}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Voltar para os níveis"
      />
    </>
  )
}
