import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Music,
  Puzzle,
  Search,
  Type,
  Volume2,
} from 'lucide-react'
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
  TOTAL_RHYME_ROUNDS,
  TOTAL_SENTENCE_ROUNDS,
  TOTAL_STORY_ROUNDS,
  TOTAL_WORD_ROUNDS,
  buildRiddleRounds,
  buildRhymeRounds,
  buildSentenceRounds,
  buildStoryRounds,
  buildWordRounds,
  isSentenceComplete,
  nextToken,
} from './readingGame.js'
import './Reading.css'

const MENU_SPEECH =
  'Mundo da leitura! Escolha uma brincadeira: montar frases, ler pistas, rimas, achar palavras ou ler historinhas.'

const READING_GAMES = [
  {
    mode: 'sentences',
    title: 'Monte a frase',
    description: 'Toque nas palavras na ordem certa e ouça a frase ficar pronta.',
    icon: Puzzle,
    className: 'reading-menu__card--build',
    speech: 'Vamos montar frases!',
  },
  {
    mode: 'riddles',
    title: 'Leia e adivinhe',
    description: 'Leia a pista com calma e escolha a figura que combina.',
    icon: Search,
    className: 'reading-menu__card--riddle',
    speech: 'Vamos ler as pistas e adivinhar!',
  },
  {
    mode: 'rhymes',
    title: 'Rimas divertidas',
    description: 'Leia a palavra e ache outra que termina com o mesmo som.',
    icon: Music,
    className: 'reading-menu__card--rhyme',
    speech: 'Vamos brincar de rima!',
  },
  {
    mode: 'words',
    title: 'Ache a palavra',
    description: 'Olhe a figura e leia as palavras até encontrar a certa.',
    icon: Type,
    className: 'reading-menu__card--words',
    speech: 'Vamos achar a palavra certa!',
  },
  {
    mode: 'stories',
    title: 'Leia comigo',
    description: 'Leia uma historinha página por página e responda a pergunta.',
    icon: BookOpen,
    className: 'reading-menu__card--story',
    speech: 'Vamos ler uma historinha juntos!',
  },
]

function ReadingMenu({ onChoose }) {
  useNarration(MENU_SPEECH, { delay: 480 })

  return (
    <div className="game-stage reading-menu">
      <PromptBubble
        character={characterForWorld('leitura')}
        text="Vamos ler brincando!"
        caption="Monte frases, adivinhe pistas, rime, ache palavras e leia historinhas."
        onRepeat={() => audioService.speak(MENU_SPEECH)}
      />

      <div className="reading-menu__grid">
        {READING_GAMES.map(({ mode, title, description, icon: Icon, className }) => (
          <button
            key={mode}
            type="button"
            className={`reading-menu__card ${className}`}
            onClick={() => onChoose(mode)}
          >
            <span className="reading-menu__icon" aria-hidden="true">
              <Icon size={38} strokeWidth={2.2} />
            </span>
            <span className="reading-menu__text">
              <strong>{title}</strong>
              <small>{description}</small>
            </span>
            <span className="reading-menu__go">
              Começar
              <ArrowRight size={19} strokeWidth={2.8} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      <p className="reading-menu__note">
        <BookOpen size={18} strokeWidth={2.4} aria-hidden="true" />
        Cada palavra lida é uma porta mágica que se abre.
      </p>
    </div>
  )
}

/**
 * Base das brincadeiras de escolha (pistas, rimas e palavras).
 * Toda a sequência de acerto, dica, estrela e troca de rodada fica aqui;
 * cada jogo só diz como desenhar o cartão e as opções.
 */
function ChoiceGame({
  buildRounds,
  totalRounds,
  progressLabel,
  promptText,
  promptCaption,
  correctId,
  successMessage,
  successSpeech,
  retryMessage,
  hintMessage,
  renderCard,
  renderOption,
  optionClassName = 'reading-option',
  celebration,
  onExit,
}) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds, setRounds] = useState(() => buildRounds())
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

    if (option.id === correctId(round)) {
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: successMessage(round, option) })
      audioService.playSfx('success')
      audioService.speak(successSpeech(round, option))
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
      }, 2400)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setStatuses({ [option.id]: 'wrong', [correctId(round)]: 'hint' })
      setFeedback({ status: 'hint', message: hintMessage })
      audioService.speak(hintMessage)
    } else {
      setStatuses({ [option.id]: 'wrong' })
      setFeedback({ status: 'retry', message: retryMessage })
      audioService.speak(retryMessage)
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
    setRounds(buildRounds())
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
          <ProgressDots total={totalRounds} current={roundIndex} label={progressLabel} />
          <span className="round-count">
            {roundIndex + 1} de {totalRounds}
          </span>
        </div>

        <PromptBubble
          character={characterForWorld('leitura')}
          text={promptText}
          caption={promptCaption}
          onRepeat={repeat}
        />

        {renderCard(round, repeat)}

        <div className="options-grid reading-options" data-cols="3">
          {round.options.map((option) => (
            <OptionTile
              key={option.id}
              status={statuses[option.id] ?? 'idle'}
              disabled={locked}
              onClick={() => choose(option)}
              label={option.label}
              ariaLabel={option.label}
              className={optionClassName}
              style={{ '--reading-accent': round.color }}
            >
              {renderOption(option)}
            </OptionTile>
          ))}
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji={celebration.emoji}
        title={celebration.title}
        message={celebration.message}
        stars={celebration.stars ?? 3}
        seed={celebration.seed}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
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
  return (
    <ChoiceGame
      buildRounds={buildRiddleRounds}
      totalRounds={TOTAL_RIDDLE_ROUNDS}
      progressLabel="Pistas lidas"
      promptText="Leia a pista e descubra quem sou eu."
      promptCaption="Toque em Ouvir se precisar de ajuda."
      correctId={(round) => round.riddle.answerId}
      successMessage={(round, option) =>
        `É ${round.riddle.answerArticle ?? 'o'} ${option.label.toLowerCase()}! Muito bem!`
      }
      successSpeech={(round, option) =>
        `Muito bem! ${round.riddle.clue} É ${round.riddle.answerArticle ?? 'o'} ${option.label.toLowerCase()}!`
      }
      retryMessage="Quase! Leia de novo e tente outra figura."
      hintMessage="Olha a figura brilhante! Tente essa."
      renderCard={(round, repeat) => (
        <div className="reading-panel riddle-card" style={{ '--reading-accent': round.riddle.color }}>
          <span className="reading-tag">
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
      )}
      renderOption={(option) => (
        <span className="reading-option__emoji" aria-hidden="true">
          {option.emoji}
        </span>
      )}
      celebration={{
        emoji: '🔎',
        title: 'Pistas descobertas!',
        message: 'Você leu cada pista e encontrou as respostas. Que orgulho!',
        seed: 27,
      }}
      onExit={onExit}
    />
  )
}

function RhymeGame({ onExit }) {
  return (
    <ChoiceGame
      buildRounds={buildRhymeRounds}
      totalRounds={TOTAL_RHYME_ROUNDS}
      progressLabel="Rimas encontradas"
      promptText="Vamos rimar!"
      promptCaption="Leia a palavra e escolha a que termina com o mesmo som."
      correctId={(round) => round.rhyme.answerId}
      successMessage={(round, option) => `${option.label} rima com ${round.rhyme.word}! Muito bem!`}
      successSpeech={(round, option) => `Muito bem! ${option.label} rima com ${round.rhyme.word}.`}
      retryMessage="Quase! Leia de novo e procure a palavra que rima."
      hintMessage="Olha a palavra que rima! Tente essa."
      renderCard={(round, repeat) => (
        <div className="reading-panel rhyme-card" style={{ '--reading-accent': round.rhyme.color }}>
          <span className="reading-tag">
            <Music size={17} strokeWidth={2.6} aria-hidden="true" />
            Rima com
          </span>
          <div className="rhyme-card__main">
            <span className="rhyme-card__emoji" aria-hidden="true">
              {round.rhyme.emoji}
            </span>
            <p className="rhyme-card__word">{round.rhyme.word}</p>
          </div>
          <button type="button" className="rhyme-card__listen" onClick={repeat}>
            <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
            Ouvir a palavra
          </button>
        </div>
      )}
      renderOption={(option) => (
        <span className="reading-option__emoji" aria-hidden="true">
          {option.emoji}
        </span>
      )}
      celebration={{
        emoji: '🎵',
        title: 'Rimas encontradas!',
        message: 'Você leu as palavras e achou cada rima. Que ouvido bom!',
        seed: 33,
      }}
      onExit={onExit}
    />
  )
}

function WordGame({ onExit }) {
  return (
    <ChoiceGame
      buildRounds={buildWordRounds}
      totalRounds={TOTAL_WORD_ROUNDS}
      progressLabel="Palavras encontradas"
      promptText="Leia e encontre a palavra."
      promptCaption="Olhe a figura e leia as palavras com calma."
      correctId={(round) => round.match.answerId}
      successMessage={(round, option) => `Isso! A palavra é ${option.label}.`}
      successSpeech={(round, option) => `Isso! A palavra é ${option.label}.`}
      retryMessage="Quase! Leia as palavras com calma e tente outra."
      hintMessage="Olha a palavra certa! Tente essa."
      optionClassName="reading-option reading-word-option"
      renderCard={(round, repeat) => (
        <div className="reading-panel word-match-card" style={{ '--reading-accent': round.match.color }}>
          <span className="reading-tag">
            <Type size={17} strokeWidth={2.6} aria-hidden="true" />
            Qual palavra é?
          </span>
          <span className="word-match-card__emoji" aria-hidden="true">
            {round.match.emoji}
          </span>
          <p className="word-match-card__hint">Leia as palavras e encontre a que combina.</p>
          <button type="button" className="word-match-card__listen" onClick={repeat}>
            <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
            Ouvir a instrução
          </button>
        </div>
      )}
      renderOption={() => null}
      celebration={{
        emoji: '🔤',
        title: 'Palavras encontradas!',
        message: 'Você leu cada palavra e encontrou a figura certa. Que esperteza!',
        seed: 39,
      }}
      onExit={onExit}
    />
  )
}

function StoryGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds, setRounds] = useState(() => buildStoryRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [pageIndex, setPageIndex] = useState(0)
  const [phase, setPhase] = useState('reading')
  const [statuses, setStatuses] = useState({})
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)
  const round = rounds[roundIndex]
  const story = round?.story
  const page = story?.pages[pageIndex]
  const isLastPage = story ? pageIndex >= story.pages.length - 1 : false

  const narration = !story || done ? '' : phase === 'question' ? story.question.text : page?.text ?? ''
  useNarration(narration, { delay: 480, enabled: !done })

  const repeat = () => {
    if (!story) return
    if (phase === 'question') {
      const options = story.question.options.map((option) => option.label).join(', ')
      audioService.speak(`${story.question.text} ${options}.`)
      return
    }
    if (page) audioService.speak(page.text)
  }

  const nextPage = () => {
    if (!story || locked || done) return
    audioService.playSfx('tap')
    if (isLastPage) {
      setPhase('question')
      audioService.playSfx('pop')
      return
    }
    setPageIndex((current) => current + 1)
    setFeedback(null)
  }

  const previousPage = () => {
    if (!story || pageIndex === 0 || locked || done) return
    audioService.playSfx('tap')
    setPageIndex((current) => current - 1)
    setFeedback(null)
  }

  const choose = (option) => {
    if (!story || phase !== 'question' || locked || done) return

    if (option.id === story.question.answerId) {
      setLocked(true)
      setStatuses({ [option.id]: 'correct' })
      setFeedback({ status: 'correct', message: `Isso! ${option.label} é a resposta certa.` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! A resposta é ${option.label.toLowerCase()}.`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishWorld('leitura', 3)
          setDone(true)
        } else {
          setRoundIndex((current) => current + 1)
          setPageIndex(0)
          setPhase('reading')
          setStatuses({})
          setFeedback(null)
          setMistakes(0)
          setLocked(false)
        }
      }, 2600)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setStatuses({ [option.id]: 'wrong', [story.question.answerId]: 'hint' })
      setFeedback({ status: 'hint', message: 'Olha a resposta brilhante! Tente essa.' })
      audioService.speak('Olha a resposta brilhante! Tente essa.')
    } else {
      setStatuses({ [option.id]: 'wrong' })
      setFeedback({ status: 'retry', message: 'Quase! Leia a pergunta de novo e tente outra resposta.' })
      audioService.speak('Quase! Leia a pergunta de novo e tente outra resposta.')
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
    setRounds(buildStoryRounds())
    setRoundIndex(0)
    setPageIndex(0)
    setPhase('reading')
    setStatuses({})
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  if (!round || !story || !page) return null

  return (
    <>
      <div className="game-stage reading-game story-game">
        <div className="round-topline">
          <ProgressDots total={TOTAL_STORY_ROUNDS} current={roundIndex} label="Histórias lidas" />
          <span className="round-count">
            {roundIndex + 1} de {TOTAL_STORY_ROUNDS}
          </span>
        </div>

        <PromptBubble
          character={characterForWorld('leitura')}
          text={phase === 'question' ? 'Agora responda a pergunta!' : story.title}
          caption={
            phase === 'question'
              ? 'Leia a pergunta e escolha a resposta.'
              : 'Leia com calma e vire a página quando quiser.'
          }
          onRepeat={repeat}
        />

        {phase === 'reading' ? (
          <article
            className="reading-panel story-card"
            style={{ '--reading-accent': story.color }}
            aria-live="polite"
          >
            <div className="story-card__head">
              <span className="reading-tag">
                <BookOpen size={17} strokeWidth={2.6} aria-hidden="true" />
                Página {pageIndex + 1} de {story.pages.length}
              </span>
              <span className="story-card__title">
                {story.emoji} {story.title}
              </span>
            </div>

            <span className="story-card__scene" aria-hidden="true">
              {page.emoji}
            </span>
            <p className="story-card__text">{page.text}</p>

            <div className="story-card__actions">
              {pageIndex > 0 ? (
                <button type="button" className="story-page-btn" onClick={previousPage}>
                  <ChevronLeft size={19} strokeWidth={2.8} aria-hidden="true" />
                  Página anterior
                </button>
              ) : null}
              <button type="button" className="story-card__listen" onClick={repeat}>
                <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
                Ouvir a página
              </button>
              <button
                type="button"
                className="story-page-btn story-page-btn--next"
                onClick={nextPage}
              >
                {isLastPage ? 'Responder' : 'Próxima página'}
                <ChevronRight size={19} strokeWidth={2.8} aria-hidden="true" />
              </button>
            </div>
          </article>
        ) : (
          <div className="reading-panel story-question" style={{ '--reading-accent': story.color }}>
            <span className="reading-tag">Pergunta</span>
            <p className="story-question__text">{story.question.text}</p>
            <button type="button" className="story-question__listen" onClick={repeat}>
              <Volume2 size={21} strokeWidth={2.6} aria-hidden="true" />
              Ouvir a pergunta
            </button>
          </div>
        )}

        {phase === 'question' ? (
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
                style={{ '--reading-accent': story.color }}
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
        open={done}
        emoji="📚"
        title="Histórias lidas!"
        message="Você leu cada historinha e respondeu as perguntas. Que leitor!"
        stars={3}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
        seed={45}
      />
    </>
  )
}

export default function Reading() {
  const world = getWorld('leitura')
  const [mode, setMode] = useState('menu')
  useStartWorld('leitura')

  const chooseMode = (nextMode) => {
    const game = READING_GAMES.find((item) => item.mode === nextMode)
    audioService.playSfx('pop')
    if (game) audioService.speak(game.speech)
    setMode(nextMode)
  }

  const backToMenu = () => {
    audioService.playSfx('pop')
    setMode('menu')
  }

  return (
    <div className="game-page reading-page" style={{ '--world-light': world?.light ?? '#e0f7ff' }}>
      <TopBar
        title="Mundo da Leitura"
        emoji="📖"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? <ReadingMenu onChoose={chooseMode} /> : null}
        {mode === 'sentences' ? <SentenceGame onExit={backToMenu} /> : null}
        {mode === 'riddles' ? <RiddleGame onExit={backToMenu} /> : null}
        {mode === 'rhymes' ? <RhymeGame onExit={backToMenu} /> : null}
        {mode === 'words' ? <WordGame onExit={backToMenu} /> : null}
        {mode === 'stories' ? <StoryGame onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
