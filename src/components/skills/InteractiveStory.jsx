import { useState } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import PromptBubble from '../common/PromptBubble.jsx'
import ProgressDots from '../common/ProgressDots.jsx'
import OptionTile from '../games/OptionTile.jsx'
import FeedbackBanner from '../games/FeedbackBanner.jsx'
import Celebration from '../animations/Celebration.jsx'

function getInteraction(page) {
  if (!page?.interaction) return null
  const interaction = page.interaction
  if (!interaction.prompt || !interaction.answerId || !Array.isArray(interaction.options)) return null
  return interaction
}

/**
 * Historinha interativa com páginas, toques para participar e pergunta final.
 * Usada pelo Mundo do Desfralde para ensinar a rotina com acolhimento.
 */
export default function InteractiveStory({
  story,
  worldId,
  character,
  guide,
  onExit,
  exitLabel = 'Escolher outra brincadeira',
  celebration,
}) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [pageIndex, setPageIndex] = useState(0)
  const [phase, setPhase] = useState('pages')
  const [answered, setAnswered] = useState({})
  const [statuses, setStatuses] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)

  const page = story.pages[pageIndex]
  const interaction = getInteraction(page)
  const interactionDone = !interaction || answered[pageIndex] === true
  const isLastPage = pageIndex >= story.pages.length - 1
  const question = story.question

  const narration =
    phase === 'question' ? question.text : phase === 'pages' ? page?.text ?? '' : ''

  useNarration(narration, { delay: 480, enabled: phase !== 'done' })

  const repeat = () => {
    if (phase === 'question') {
      const options = question.options.map((option) => option.label).join(', ')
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
    setPageIndex((current) => current + 1)
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
  }

  const previousPage = () => {
    if (locked || phase !== 'pages' || pageIndex === 0) return
    audioService.playSfx('tap')
    setPageIndex((current) => current - 1)
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
  }

  const chooseInteraction = (option) => {
    if (!interaction || interactionDone || locked || phase !== 'pages') return
    if (option.id === interaction.answerId) {
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: 'Isso mesmo! Muito bem!' })
      setAnswered((previous) => ({ ...previous, [pageIndex]: true }))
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
      setStatuses((previous) => {
        const next = { ...previous }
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
        finishWorld(worldId, 3)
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
      setFeedback({ status: 'retry', message: 'Quase! Tente outra resposta.' })
      audioService.speak('Quase! Tente outra resposta.')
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
  const showOptions = phase === 'question' || (phase === 'pages' && interaction)

  return (
    <>
      <div className="game-stage skill-game skill-story-game">
        <div className="round-topline">
          <ProgressDots
            total={story.pages.length}
            current={phase === 'question' ? story.pages.length - 1 : pageIndex}
            label="Páginas"
          />
          <span className="round-count">
            {phase === 'question' ? 'Pergunta' : `Página ${pageIndex + 1} de ${story.pages.length}`}
          </span>
        </div>

        <PromptBubble
          character={character}
          guide={character ? undefined : guide}
          text={phase === 'question' ? 'Hora da pergunta!' : story.title}
          caption={
            phase === 'question'
              ? 'Escolha a resposta com calma.'
              : 'Leia com calma e toque nas respostas.'
          }
          onRepeat={repeat}
        />

        {phase === 'pages' ? (
          <article className="skill-panel skill-story" style={{ '--skill-accent': story.color }}>
            <div className="skill-story__head">
              <span className="skill-tag">
                <BookOpen size={17} strokeWidth={2.6} aria-hidden="true" />
                Página {pageIndex + 1} de {story.pages.length}
              </span>
              <span className="skill-story__title">
                {story.cover} {story.title}
              </span>
            </div>

            <span className="skill-story__scene" aria-hidden="true">
              {page.emoji}
            </span>
            <p className="skill-story__text">{page.text}</p>

            {interaction ? <p className="skill-story__prompt">{interaction.prompt}</p> : null}

            <div className="skill-story__actions">
              {pageIndex > 0 ? (
                <button type="button" className="skill-story-btn" onClick={previousPage}>
                  <ChevronLeft size={19} strokeWidth={2.8} aria-hidden="true" />
                  Voltar
                </button>
              ) : null}
              <button type="button" className="skill-story__listen" onClick={repeat}>
                <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
                Ouvir
              </button>
              <button type="button" className="skill-story-btn skill-story-btn--next" onClick={nextPage}>
                {isLastPage ? 'Pergunta' : 'Próxima página'}
                <ChevronRight size={19} strokeWidth={2.8} aria-hidden="true" />
              </button>
            </div>
          </article>
        ) : (
          <div className="skill-panel skill-question" style={{ '--skill-accent': story.color }}>
            <span className="skill-tag">Pergunta</span>
            <p className="skill-question__text">{question.text}</p>
            <button type="button" className="skill-story__listen" onClick={repeat}>
              <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
              Ouvir a pergunta
            </button>
          </div>
        )}

        {showOptions ? (
          <div className="options-grid skill-options" data-cols="3">
            {activeOptions.map((option) => (
              <OptionTile
                key={option.id}
                status={statuses[option.id] ?? 'idle'}
                disabled={locked || (phase === 'pages' && interactionDone)}
                onClick={() => onChoose(option)}
                label={option.label}
                ariaLabel={option.label}
                className="skill-story-option"
                style={{ '--skill-accent': story.color }}
              >
                <span className="skill-story-option__emoji" aria-hidden="true">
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
        emoji={celebration?.emoji ?? '🌟'}
        title={celebration?.title ?? 'História terminada!'}
        message={celebration?.message ?? 'Muito bem, Samuel!'}
        stars={celebration?.stars ?? 3}
        seed={celebration?.seed ?? 7}
        onReplay={replay}
        onExit={onExit}
        exitLabel={exitLabel}
      />
    </>
  )
}
