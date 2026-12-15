import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Sparkles, Volume2 } from 'lucide-react'
import { LETTERS } from '../../data/letters.js'
import { characterForWorld } from '../../data/worlds.js'
import { letterSpeech, TOTAL_LETTER_ROUNDS, buildLetterRound } from './letterGame.js'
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
import './Letters.css'

function LetterExplorer({ onPlay }) {
  const [index, setIndex] = useState(0)
  const current = LETTERS[index]
  const chipRefs = useRef([])

  useNarration(index === 0 ? 'Vamos conhecer as letras! Toque nas setinhas ou em uma letra.' : letterSpeech(current), {
    delay: 400,
  })

  useEffect(() => {
    chipRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [index])

  const go = (step) => {
    audioService.playSfx('tap')
    setIndex((previous) => (previous + step + LETTERS.length) % LETTERS.length)
  }

  const speak = () => {
    audioService.playSfx('pop')
    audioService.speak(letterSpeech(current))
  }

  return (
    <div className="game-stage letter-stage">
      <PromptBubble
        guide="⭐"
        character={characterForWorld('letras')}
        text="Vamos conhecer as letrinhas!"
        caption="Toque nas setinhas ou em uma letra."
        onRepeat={() => audioService.speak('Vamos conhecer as letras! Toque nas setinhas ou em uma letra.')}
      />

      <div className="letter-stage__row">
        <button type="button" className="letter-arrow" onClick={() => go(-1)} aria-label="Letra anterior">
          <ArrowLeft size={30} strokeWidth={3} />
        </button>

        <button
          type="button"
          className="letter-card"
          style={{ '--letter-accent': current.color }}
          onClick={speak}
          aria-label={`Letra ${current.letter}, de ${current.word}. Ouvir.`}
        >
          <span className="letter-card__badge">Letra {index + 1} de {LETTERS.length}</span>
          <span className="letter-card__deco letter-card__deco--1" aria-hidden="true">✦</span>
          <span className="letter-card__deco letter-card__deco--2" aria-hidden="true">✦</span>
          <span className="letter-card__letters">
            <span className="letter-card__upper">{current.letter}</span>
            <span className="letter-card__lower">{current.letter.toLowerCase()}</span>
          </span>
          <span className="letter-card__word">
            <span className="letter-card__emoji" aria-hidden="true">
              {current.emoji}
            </span>
            <span className="letter-card__word-text">{current.word}</span>
          </span>
          <span className="letter-card__speak">
            <Volume2 size={19} strokeWidth={2.5} aria-hidden="true" />
            Ouvir
          </span>
        </button>

        <button type="button" className="letter-arrow" onClick={() => go(1)} aria-label="Próxima letra">
          <ArrowRight size={30} strokeWidth={3} />
        </button>
      </div>

      <div className="letter-strip" aria-label="Todas as letras">
        {LETTERS.map((item, letterIndex) => (
          <button
            key={item.letter}
            ref={(element) => {
              chipRefs.current[letterIndex] = element
            }}
            type="button"
            className={`letter-chip ${letterIndex === index ? 'is-active' : ''}`}
            style={{ '--chip-accent': item.color }}
            onClick={() => {
              audioService.playSfx('tap')
              setIndex(letterIndex)
            }}
            aria-label={`Letra ${item.letter}`}
            aria-pressed={letterIndex === index}
          >
            {item.letter}
          </button>
        ))}
      </div>

      <button type="button" className="btn btn--candy btn--big letter-play" onClick={onPlay}>
        <Sparkles size={24} strokeWidth={2.6} aria-hidden="true" />
        Brincar de achar a letra
      </button>
    </div>
  )
}

function LetterQuiz({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [roundIndex, setRoundIndex] = useState(0)
  const [round, setRound] = useState(() => buildLetterRound(0))
  const [statuses, setStatuses] = useState({})
  const [locked, setLocked] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)
  const mistakesRef = useRef(0)

  useNarration(round.speech, { delay: 500, enabled: !done })

  const repeat = () => audioService.speak(round.speech)

  const choose = (option) => {
    if (locked || done) return
    if (option.letter === round.target.letter) {
      setLocked(true)
      setStatuses({ [option.letter]: 'correct' })
      setFeedback({ status: 'correct', message: `${round.target.letter} de ${round.target.word}!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${round.target.letter}!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= TOTAL_LETTER_ROUNDS) {
          finishWorld('letras', 3)
          setDone(true)
        } else {
          const nextIndex = roundIndex + 1
          setRoundIndex(nextIndex)
          setRound(buildLetterRound(nextIndex))
          setStatuses({})
          setFeedback(null)
          setLocked(false)
          mistakesRef.current = 0
        }
      }, 1450)
      return
    }

    mistakesRef.current += 1
    audioService.playSfx('wrong')
    if (mistakesRef.current >= 2) {
      setStatuses({ [option.letter]: 'wrong', [round.targetId]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha a letra brilhante!' })
      audioService.speak('Olha a letra brilhante! Tente de novo.')
    } else {
      setStatuses({ [option.letter]: 'wrong' })
      setFeedback({ status: 'retry', message: 'Quase! Tenta de novo.' })
      audioService.speak('Quase! Tenta de novo.')
    }
    setLocked(true)
    later(() => {
      setLocked(false)
      setStatuses((previous) => {
        const next = { ...previous }
        delete next[option.letter]
        return next
      })
    }, 620)
  }

  const replay = () => {
    setDone(false)
    setRoundIndex(0)
    setRound(buildLetterRound(0))
    setStatuses({})
    setFeedback(null)
    setLocked(false)
    mistakesRef.current = 0
  }

  return (
    <>
      <div className="game-stage">
        <div className="round-topline">
          <ProgressDots total={TOTAL_LETTER_ROUNDS} current={roundIndex} label="Rodadas de letras" />
          <span className="round-count">
            {roundIndex + 1} de {TOTAL_LETTER_ROUNDS}
          </span>
        </div>

        <PromptBubble guide="⭐" character={characterForWorld('letras')} text={round.prompt} onRepeat={repeat} />

        <div className="letter-clue" style={{ '--clue-color': round.target.color }}>
          {round.type === 'find-word' ? (
            <>
              <span className="letter-clue__emoji" aria-hidden="true">
                {round.target.emoji}
              </span>
              <span className="letter-clue__word">{round.target.word}</span>
              <span className="letter-clue__hint">Começa com qual letra?</span>
            </>
          ) : (
            <>
              <span className="letter-clue__letter" aria-hidden="true">
                {round.target.letter}
              </span>
              <span className="letter-clue__word">de {round.target.word}</span>
              <span className="letter-clue__hint">Encontre a letra</span>
            </>
          )}
        </div>

        <div className="options-grid" data-cols="3">
          {round.options.map((option) => (
            <OptionTile
              key={option.letter}
              status={statuses[option.letter] ?? 'idle'}
              disabled={locked}
              onClick={() => choose(option)}
              ariaLabel={`Letra ${option.letter}`}
              style={{ '--letter-color': option.color }}
              className="letter-option"
            >
              <span className="letter-option__letter">{option.letter}</span>
            </OptionTile>
          ))}
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🔤"
        title="Letrinhas na cabeça!"
        message="Você encontrou as letras e ganhou estrelinhas. Que demais!"
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Conhecer as letras"
        seed={12}
      />
    </>
  )
}

export default function Letters() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('explore')
  useStartWorld('letras')

  const startQuiz = () => {
    audioService.playSfx('pop')
    setMode('quiz')
  }

  return (
    <div className="game-page letters-page" style={{ '--world-light': '#f0e5ff' }}>
      <TopBar title="Mundo das Letras" emoji="🔤" backTo="/mundos" />
      <div className="game-content">
        {mode === 'explore' ? <LetterExplorer onPlay={startQuiz} /> : null}
        {mode === 'quiz' ? <LetterQuiz onExit={() => setMode('explore')} /> : null}
      </div>
    </div>
  )
}
