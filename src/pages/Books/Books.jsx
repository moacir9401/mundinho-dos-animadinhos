import { useState } from 'react'
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { BOOKS } from '../../data/books.js'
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
import { getPageInteraction, isInteractionCorrect } from './booksGame.js'
import './Books.css'

const MENU_SPEECH = 'Mundo dos livros! Escolha um livrinho para ler comigo.'

function BookMenu({ onChoose }) {
  useNarration(MENU_SPEECH, { delay: 480 })

  return (
    <div className="game-stage books-menu">
      <PromptBubble
        character={characterForWorld('livros')}
        text="Vamos ler um livrinho?"
        caption="Escolha um livro e toque nas páginas para participar da história."
        onRepeat={() => audioService.speak(MENU_SPEECH)}
      />

      <div className="books-menu__grid">
        {BOOKS.map((book) => (
          <button
            key={book.id}
            type="button"
            className="books-menu__card"
            style={{ '--book-accent': book.color, '--book-light': book.light }}
            onClick={() => onChoose(book)}
          >
            <span className="books-menu__cover" aria-hidden="true">
              {book.cover}
            </span>
            <span className="books-menu__text">
              <strong>{book.title}</strong>
              <small>{book.pages.length} páginas</small>
            </span>
            <span className="books-menu__go">
              Ler
              <ArrowRight size={19} strokeWidth={2.8} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      <p className="books-menu__note">
        <BookOpen size={18} strokeWidth={2.4} aria-hidden="true" />
        Toque, ouça e participe da história.
      </p>
    </div>
  )
}

function BookReader({ book, onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [pageIndex, setPageIndex] = useState(0)
  const [phase, setPhase] = useState('pages') // pages | question | done
  const [answered, setAnswered] = useState({})
  const [statuses, setStatuses] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)

  const page = book.pages[pageIndex]
  const interaction = getPageInteraction(page)
  const interactionDone = !interaction || answered[pageIndex] === true
  const isLastPage = pageIndex >= book.pages.length - 1
  const question = book.question

  const narration =
    phase === 'question' ? question.text : phase === 'pages' ? page?.text ?? '' : ''

  useNarration(narration, { delay: 480, enabled: phase !== 'done' })

  const repeat = () => {
    if (phase === 'question') {
      const options = question.options.map((o) => o.label).join(', ')
      audioService.speak(`${question.text} ${options}.`)
      return
    }
    if (page) audioService.speak(page.text)
  }

  const nextPage = () => {
    if (locked || phase !== 'pages') return
    if (interaction && !interactionDone) {
      setFeedback({ status: 'hint', message: 'Responda primeiro para virar a página!' })
      audioService.speak('Toque na resposta para continuar a história.')
      return
    }
    audioService.playSfx('tap')
    if (isLastPage) {
      setPhase('question')
      setStatuses({})
      setFeedback(null)
      setMistakes(0)
      audioService.playSfx('pop')
      return
    }
    setPageIndex((i) => i + 1)
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
  }

  const prevPage = () => {
    if (locked || phase !== 'pages' || pageIndex === 0) return
    audioService.playSfx('tap')
    setPageIndex((i) => i - 1)
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
  }

  const chooseInteraction = (option) => {
    if (!interaction || interactionDone || locked || phase !== 'pages') return
    if (isInteractionCorrect(interaction, option.id)) {
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: 'Isso mesmo! Muito bem!' })
      setAnswered((prev) => ({ ...prev, [pageIndex]: true }))
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${option.label}.`)
      awardStars(1)
      later(() => {
        setLocked(false)
        setStatuses({})
        setFeedback(null)
        setMistakes(0)
      }, 900)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setStatuses({ [option.id]: 'wrong', [interaction.answerId]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha a resposta brilhante! Tente essa.' })
      audioService.speak('Olha a resposta brilhante! Tente essa.')
    } else {
      setStatuses({ [option.id]: 'wrong' })
      setFeedback({ status: 'retry', message: 'Quase! Tente de novo.' })
      audioService.speak('Quase! Tente de novo.')
    }
    setLocked(true)
    later(() => {
      setLocked(false)
      setStatuses((prev) => {
        const next = { ...prev }
        if (nextMistakes < 2) delete next[option.id]
        return next
      })
    }, 700)
  }

  const chooseQuestion = (option) => {
    if (phase !== 'question' || locked) return
    if (option.id === question.answerId) {
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: `Isso! ${option.label}!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! A resposta é ${option.label}.`)
      awardStars(1)
      later(() => {
        finishWorld('livros', 3)
        setPhase('done')
        setLocked(false)
      }, 1800)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setStatuses({ [option.id]: 'wrong', [question.answerId]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha a resposta brilhante! Tente essa.' })
      audioService.speak('Olha a resposta brilhante! Tente essa.')
    } else {
      setStatuses({ [option.id]: 'wrong' })
      setFeedback({ status: 'retry', message: 'Quase! Leia de novo e tente outra resposta.' })
      audioService.speak('Quase! Leia de novo e tente outra resposta.')
    }
    setLocked(true)
    later(() => {
      setLocked(false)
      setStatuses((prev) => {
        const next = { ...prev }
        if (nextMistakes < 2) delete next[option.id]
        return next
      })
    }, 700)
  }

  const replay = () => {
    setPageIndex(0)
    setPhase('pages')
    setAnswered({})
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
  }

  const activeOptions = phase === 'question' ? question.options : interaction?.options ?? []
  const onChoose = phase === 'question' ? chooseQuestion : chooseInteraction
  const showOptions = (phase === 'question') || (phase === 'pages' && interaction)

  return (
    <>
      <div className="game-stage books-reader">
        <div className="round-topline">
          <ProgressDots
            total={book.pages.length}
            current={phase === 'question' ? book.pages.length - 1 : pageIndex}
            label="Páginas"
          />
          <span className="round-count">
            {phase === 'question' ? 'Pergunta' : `Página ${pageIndex + 1} de ${book.pages.length}`}
          </span>
        </div>

        <PromptBubble
          character={characterForWorld('livros')}
          text={phase === 'question' ? 'Hora da pergunta!' : book.title}
          caption={phase === 'question' ? 'Leia e escolha a resposta.' : 'Leia com calma e participe da história.'}
          onRepeat={repeat}
        />

        {phase === 'pages' ? (
          <article className="reading-panel book-page" style={{ '--reading-accent': book.color }}>
            <div className="story-card__head">
              <span className="reading-tag">
                <BookOpen size={17} strokeWidth={2.6} aria-hidden="true" />
                Página {pageIndex + 1} de {book.pages.length}
              </span>
              <span className="story-card__title">
                {book.cover} {book.title}
              </span>
            </div>

            <span className="book-page__scene" aria-hidden="true">
              {page.emoji}
            </span>
            <p className="story-card__text">{page.text}</p>

            {interaction ? (
              <p className="book-page__prompt">{interaction.prompt}</p>
            ) : null}

            <div className="story-card__actions">
              {pageIndex > 0 ? (
                <button type="button" className="story-page-btn" onClick={prevPage}>
                  <ChevronLeft size={19} strokeWidth={2.8} aria-hidden="true" />
                  Voltar
                </button>
              ) : null}
              <button type="button" className="story-card__listen" onClick={repeat}>
                <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
                Ouvir
              </button>
              <button type="button" className="story-page-btn story-page-btn--next" onClick={nextPage}>
                {isLastPage ? 'Pergunta' : 'Próxima página'}
                <ChevronRight size={19} strokeWidth={2.8} aria-hidden="true" />
              </button>
            </div>
          </article>
        ) : (
          <div className="reading-panel story-question" style={{ '--reading-accent': book.color }}>
            <span className="reading-tag">Pergunta</span>
            <p className="story-question__text">{question.text}</p>
            <button type="button" className="story-question__listen" onClick={repeat}>
              <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
              Ouvir a pergunta
            </button>
          </div>
        )}

        {showOptions ? (
          <div className="options-grid reading-options" data-cols="3">
            {activeOptions.map((option) => (
              <OptionTile
                key={option.id}
                status={statuses[option.id] ?? 'idle'}
                disabled={locked || (phase === 'pages' && interactionDone)}
                onClick={() => onChoose(option)}
                label={option.label}
                ariaLabel={option.label}
                className="reading-option"
                style={{ '--reading-accent': book.color }}
              >
                <span className="reading-option__emoji" aria-hidden="true">
                  {option.emoji}
                </span>
              </OptionTile>
            ))}
          </div>
        ) : null}

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={phase === 'done'}
        emoji="📚"
        title="Livro terminado!"
        message={`Você leu "${book.title}". Que leitor incrível!`}
        stars={3}
        seed={book.id.length * 7}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outro livro"
      />
    </>
  )
}

export default function Books() {
  const world = getWorld('livros')
  const [selected, setSelected] = useState(null)
  useStartWorld('livros')

  const chooseBook = (book) => {
    audioService.playSfx('pop')
    audioService.speak(book.speech)
    setSelected(book)
  }

  const backToMenu = () => {
    audioService.playSfx('pop')
    setSelected(null)
  }

  return (
    <div className="game-page books-page" style={{ '--world-light': world?.light ?? '#fff4da' }}>
      <TopBar
        title="Mundo dos Livros"
        emoji="📚"
        backTo="/mundos"
        onBack={selected ? backToMenu : undefined}
      />
      <div className="game-content">
        {selected ? <BookReader book={selected} onExit={backToMenu} /> : <BookMenu onChoose={chooseBook} />}
      </div>
    </div>
  )
}
