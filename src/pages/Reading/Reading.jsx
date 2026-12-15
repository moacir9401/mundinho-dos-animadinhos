import { useState } from 'react'
import { ArrowRight, BookOpen, Puzzle, Search, Volume2 } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { characterForWorld, getWorld } from '../../data/worlds.js'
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
import {
  TOTAL_RIDDLE_ROUNDS,
  TOTAL_SENTENCE_ROUNDS,
  buildRiddleRounds,
  buildSentenceRounds,
  isSentenceComplete,
  nextToken,
} from './readingGame.js'
import './Reading.css'

const MENU_SPEECH =
  'Mundo da leitura! Quer montar uma frase ou ler uma pista e adivinhar? Escolha uma brincadeira.'

function ReadingMenu({ onChoose }) {
  useNarration(MENU_SPEECH, { delay: 480 })

  return (
    <div className="game-stage reading-menu">
      <PromptBubble
        character={characterForWorld('leitura')}
        text="Vamos ler brincando!"
        caption="Monte uma frase ou descubra quem está escondido na pista."
        onRepeat={() => audioService.speak(MENU_SPEECH)}
      />

      <div className="reading-menu__grid">
        <button
          type="button"
          className="reading-menu__card reading-menu__card--build"
          onClick={() => onChoose('sentences')}
        >
          <span className="reading-menu__icon" aria-hidden="true">
            <Puzzle size={40} strokeWidth={2.2} />
          </span>
          <span className="reading-menu__text">
            <strong>Monte a frase</strong>
            <small>Toque nas palavras na ordem certa e ouça a frase ficar pronta.</small>
          </span>
          <span className="reading-menu__go">
            Começar
            <ArrowRight size={20} strokeWidth={2.8} aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          className="reading-menu__card reading-menu__card--riddle"
          onClick={() => onChoose('riddles')}
        >
          <span className="reading-menu__icon" aria-hidden="true">
            <Search size={40} strokeWidth={2.4} />
          </span>
          <span className="reading-menu__text">
            <strong>Leia e adivinhe</strong>
            <small>Leia a pista com calma e escolha a figura que combina.</small>
          </span>
          <span className="reading-menu__go">
            Começar
            <ArrowRight size={20} strokeWidth={2.8} aria-hidden="true" />
          </span>
        </button>
      </div>

      <p className="reading-menu__note">
        <BookOpen size={18} strokeWidth={2.4} aria-hidden="true" />
        Cada palavra lida é uma porta mágica que se abre.
      </p>
    </div>
  )
}

function SentenceGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds, setRounds] = useState(() => buildSentenceRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [placed, setPlaced] = useState([])
  const [statuses, setStatuses] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)
  const round = rounds[roundIndex]

  useNarration(round?.speech ?? '', { delay: 500, enabled: !done })

  const hintToken = feedback?.status === 'hint' ? nextToken(round, placed.length) : null

  const repeat = () => {
    if (round) audioService.speak(round.speech)
  }

  const choose = (token) => {
    if (!round || locked || done) return
    if (placed.some((item) => item.id === token.id)) return

    if (token.position === placed.length) {
      const nextPlaced = [...placed, token]
      audioService.playSfx('tap')
      audioService.speak(token.word)
      setPlaced(nextPlaced)
      setStatuses((previous) => {
        const next = { ...previous }
        delete next[token.id]
        return next
      })
      setFeedback(null)
      setMistakes(0)

      if (isSentenceComplete(round, nextPlaced.length)) {
        setLocked(true)
        setFeedback({ status: 'correct', message: round.text })
        audioService.playSfx('success')
        awardStars(1)
        later(() => audioService.speak(`Muito bem! ${round.text}`), 520)
        later(() => {
          if (roundIndex + 1 >= rounds.length) {
            finishWorld('leitura', 3)
            setDone(true)
          } else {
            setRoundIndex((current) => current + 1)
            setPlaced([])
            setStatuses({})
            setFeedback(null)
            setMistakes(0)
            setLocked(false)
          }
        }, 2400)
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    setStatuses((previous) => ({ ...previous, [token.id]: 'wrong' }))
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setFeedback({ status: 'hint', message: 'A próxima palavra está brilhando!' })
      audioService.speak('Olha a palavra brilhante! Tente essa.')
    } else {
      setFeedback({ status: 'retry', message: 'Quase! Tenta outra palavra.' })
      audioService.speak('Quase! Tenta outra palavra.')
    }
    setLocked(true)
    later(() => {
      setLocked(false)
      setStatuses((previous) => {
        const next = { ...previous }
        delete next[token.id]
        return next
      })
    }, 700)
  }

  const replay = () => {
    setRounds(buildSentenceRounds())
    setRoundIndex(0)
    setPlaced([])
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  if (!round) return null

  return (
    <>
      <div className="game-stage reading-game">
        <div className="round-topline">
          <ProgressDots total={TOTAL_SENTENCE_ROUNDS} current={roundIndex} label="Frases montadas" />
          <span className="round-count">
            {roundIndex + 1} de {TOTAL_SENTENCE_ROUNDS}
          </span>
        </div>

        <PromptBubble
          character={characterForWorld('leitura')}
          text={round.text}
          caption="Leia e monte a frase na ordem certa, palavra por palavra."
          onRepeat={repeat}
        />

        <div className="sentence-board" style={{ '--sentence-accent': round.sentence.color }}>
          <span className="sentence-board__scene" aria-hidden="true">
            {round.sentence.emoji}
          </span>

          <div className="sentence-board__slots" aria-label={`Frase com ${round.sentence.words.length} palavras`}>
            {round.sentence.words.map((word, index) => {
              const token = placed[index]
              return (
                <span
                  key={`${round.id}-slot-${index}`}
                  className={`sentence-slot ${token ? 'is-filled' : ''}`.trim()}
                  aria-label={token ? token.word : `Espaço ${index + 1} vazio`}
                >
                  {token ? token.word : <span className="sentence-slot__blank" aria-hidden="true" />}
                </span>
              )
            })}
          </div>

          <button type="button" className="sentence-board__listen" onClick={repeat}>
            <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
            Ouvir a frase
          </button>
        </div>

        <div className="word-bank" aria-label="Palavras para montar a frase">
          {round.tokens.map((token) => {
            const used = placed.some((item) => item.id === token.id)
            const isHinted = hintToken?.id === token.id
            const status = statuses[token.id] ?? (isHinted ? 'hint' : 'idle')
            return (
              <button
                key={token.id}
                type="button"
                className={`word-chip ${used ? 'is-used' : ''} ${status !== 'idle' ? `is-${status}` : ''}`.trim()}
                disabled={used}
                onClick={() => choose(token)}
                aria-label={used ? `${token.word}, já usada` : `Palavra ${token.word}`}
              >
                {token.word}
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
        emoji="📖"
        title="Frases completas!"
        message="Você leu e montou cada frase. Que leitor esperto!"
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
        seed={21}
      />
    </>
  )
}

function RiddleGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds, setRounds] = useState(() => buildRiddleRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [statuses, setStatuses] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)
  const round = rounds[roundIndex]

  useNarration(round?.speech ?? '', { delay: 500, enabled: !done })

  const repeat = () => {
    if (round) audioService.speak(round.speech)
  }

  const choose = (option) => {
    if (!round || locked || done) return

    if (option.id === round.riddle.answerId) {
      const answer = `${round.riddle.answerArticle ?? 'o'} ${option.label.toLowerCase()}`
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: `É ${answer}! Muito bem!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${round.riddle.clue} É ${answer}!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishWorld('leitura', 3)
          setDone(true)
        } else {
          setRoundIndex((current) => current + 1)
          setStatuses({})
          setFeedback(null)
          setMistakes(0)
          setLocked(false)
        }
      }, 2200)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setStatuses({ [option.id]: 'wrong', [round.riddle.answerId]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha a figura brilhante!' })
      audioService.speak('Olha a figura brilhante! Tente essa.')
    } else {
      setStatuses({ [option.id]: 'wrong' })
      setFeedback({ status: 'retry', message: 'Quase! Leia de novo e tente outra figura.' })
      audioService.speak('Quase! Leia de novo e tente outra figura.')
    }
    setLocked(true)
    later(() => {
      setLocked(false)
      setStatuses((previous) => {
        const next = { ...previous }
        if (nextMistakes < 2) delete next[option.id]
        return next
      })
    }, 700)
  }

  const replay = () => {
    setRounds(buildRiddleRounds())
    setRoundIndex(0)
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  if (!round) return null

  return (
    <>
      <div className="game-stage reading-game">
        <div className="round-topline">
          <ProgressDots total={TOTAL_RIDDLE_ROUNDS} current={roundIndex} label="Pistas lidas" />
          <span className="round-count">
            {roundIndex + 1} de {TOTAL_RIDDLE_ROUNDS}
          </span>
        </div>

        <PromptBubble
          character={characterForWorld('leitura')}
          text="Leia a pista e descubra quem sou eu."
          caption="Toque em Ouvir se precisar de ajuda."
          onRepeat={repeat}
        />

        <div className="riddle-card" style={{ '--riddle-accent': round.riddle.color }}>
          <span className="riddle-card__tag">
            <Search size={17} strokeWidth={2.6} aria-hidden="true" />
            Leia com calma
          </span>
          <p className="riddle-card__clue">{round.riddle.clue}</p>
          <p className="riddle-card__question">Quem sou eu? 🤔</p>
          <button type="button" className="riddle-card__listen" onClick={repeat}>
            <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
            Ouvir a pista
          </button>
        </div>

        <div className="options-grid reading-options" data-cols="3">
          {round.options.map((option) => (
            <OptionTile
              key={option.id}
              status={statuses[option.id] ?? 'idle'}
              disabled={locked}
              onClick={() => choose(option)}
              label={option.label}
              ariaLabel={option.label}
              className="reading-option"
              style={{ '--reading-accent': round.riddle.color }}
            >
              <span className="reading-option__emoji" aria-hidden="true">
                {option.emoji}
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
        emoji="🔎"
        title="Pistas descobertas!"
        message="Você leu cada pista e encontrou as respostas. Que orgulho!"
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
        seed={27}
      />
    </>
  )
}

export default function Reading() {
  const world = getWorld('leitura')
  const [mode, setMode] = useState('menu')
  useStartWorld('leitura')

  const chooseMode = (nextMode) => {
    audioService.playSfx('pop')
    audioService.speak(
      nextMode === 'sentences'
        ? 'Vamos montar frases!'
        : 'Vamos ler as pistas e adivinhar!',
    )
    setMode(nextMode)
  }

  return (
    <div className="game-page reading-page" style={{ '--world-light': world?.light ?? '#e0f7ff' }}>
      <TopBar title="Mundo da Leitura" emoji="📖" backTo="/mundos" />
      <div className="game-content">
        {mode === 'menu' ? <ReadingMenu onChoose={chooseMode} /> : null}
        {mode === 'sentences' ? <SentenceGame onExit={() => setMode('menu')} /> : null}
        {mode === 'riddles' ? <RiddleGame onExit={() => setMode('menu')} /> : null}
      </div>
    </div>
  )
}
