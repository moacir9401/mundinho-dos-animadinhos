import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { getWorld } from '../../data/worlds.js'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import FeedbackBanner from '../../components/games/FeedbackBanner.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import WorldMenu from '../../components/skills/WorldMenu.jsx'
import ChoiceRounds from '../../components/skills/ChoiceRounds.jsx'
import {
  CHILD_NAME,
  NAME_LETTERS,
  buildInitialRounds,
  buildLetterNumberRounds,
  buildMyNameRounds,
  countFoundTargets,
  isLetterNumberRoundComplete,
  letterNameOf,
} from './namesGame.js'
import '../Skills/Skills.css'

const NAMES_MODES = [
  {
    mode: 'my-name',
    title: 'Meu nome é Samuel',
    description: 'Ouça as letras, ache o próprio nome e a letra inicial.',
    emoji: '📛',
    speech: 'Vamos brincar com o meu nome! Meu nome é Samuel.',
    color: '#b0489a',
    colorDark: '#832e70',
    light: '#fbe6f5',
  },
  {
    mode: 'initial',
    title: 'Primeira letra',
    description: 'Descubra com qual letra começa o nome de cada amigo.',
    emoji: '🔤',
    speech: 'Vamos descobrir a primeira letra dos nomes dos amigos e da professora!',
    color: '#5a67d8',
    colorDark: '#3a46a8',
    light: '#e8ebff',
  },
  {
    mode: 'letter-number',
    title: 'Letra ou número?',
    description: 'Toque só nas letras ou só nos números.',
    emoji: '🔢',
    speech: 'Vamos separar as letras dos números!',
    color: '#1f8aad',
    colorDark: '#0d607d',
    light: '#def4fb',
  },
]

function MyNameGame({ onExit }) {
  return (
    <ChoiceRounds
      worldId="nomes"
      buildRounds={buildMyNameRounds}
      progressLabel="Meu nome"
      guide="📛"
      promptText={(round) => round.prompt}
      promptCaption="Toque nas letras do nome para ouvir cada uma."
      correctId={(round) => round.correctId}
      successMessage={(round) =>
        round.type === 'name'
          ? `Isso! Meu nome é ${CHILD_NAME}!`
          : `Isso! O nome ${CHILD_NAME} começa com a letra ${NAME_LETTERS[0]}!`
      }
      successSpeech={(round) =>
        round.type === 'name'
          ? `Isso! Meu nome é ${CHILD_NAME}!`
          : `Isso! O nome ${CHILD_NAME} começa com a letra ${letterNameOf(NAME_LETTERS[0])}.`
      }
      retryMessage={(round) =>
        round.type === 'name'
          ? `Quase! Meu nome é ${CHILD_NAME}. Tente de novo.`
          : `Quase! Olhe a primeira letra do nome ${CHILD_NAME}.`
      }
      hintMessage={(round) =>
        round.type === 'name'
          ? `Olha o nome brilhante: ${CHILD_NAME}!`
          : `Olha a letra brilhante: ${NAME_LETTERS[0]}!`
      }
      renderCard={(round) => (
        <div className="skill-panel names-name-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">
            <BookOpen size={16} strokeWidth={2.6} aria-hidden="true" />
            {round.type === 'name' ? 'Meu nome' : 'Primeira letra'}
          </span>
          <div className="names-letters" role="group" aria-label={`Letras do nome ${CHILD_NAME}`}>
            {NAME_LETTERS.map((letter, index) => (
              <button
                key={`${letter}-${index}`}
                type="button"
                className={`names-letter-chip ${round.type === 'initial' && index === 0 ? 'is-initial' : ''}`.trim()}
                onClick={() => {
                  audioService.playSfx('tap')
                  audioService.speak(`Letra ${letterNameOf(letter)}, de ${CHILD_NAME}.`)
                }}
                aria-label={`Letra ${letter}, de ${CHILD_NAME}. Ouvir.`}
              >
                {letter}
              </button>
            ))}
          </div>
          <span className="names-name-card__caption">Toque em cada letra para ouvir</span>
        </div>
      )}
      optionLabel={(option) => option.label}
      optionClassName="names-option"
      columns={3}
      celebration={{
        emoji: '📛',
        title: `Meu nome é ${CHILD_NAME}!`,
        message: `Você reconheceu o próprio nome e a primeira letra: ${NAME_LETTERS[0]} de ${CHILD_NAME}. Que orgulho!`,
        seed: 101,
      }}
      onExit={onExit}
    />
  )
}

function InitialGame({ onExit }) {
  return (
    <ChoiceRounds
      worldId="nomes"
      buildRounds={buildInitialRounds}
      progressLabel="Primeiras letras"
      guide="🔤"
      promptText={(round) => round.prompt}
      promptCaption="Olhe a primeira letra do nome e toque nela."
      correctId={(round) => round.correctId}
      successMessage={(round) => `Isso! ${round.person.name} começa com a letra ${round.correctId}!`}
      successSpeech={(round) =>
        `Isso! ${round.namePhrase} começa com a letra ${letterNameOf(round.correctId)}.`
      }
      retryMessage={(round) =>
        `Quase! Olhe a primeira letra do nome ${round.person.name === 'Prô' ? 'da professora' : round.person.name}.`
      }
      hintMessage={(round) => `Olha a letra brilhante: ${round.correctId}!`}
      renderCard={(round) => (
        <div
          className="skill-panel names-person-card"
          style={{ '--skill-accent': round.person.color }}
        >
          <span className="skill-tag">Quem é?</span>
          <span className="names-person-card__emoji" aria-hidden="true">
            {round.person.emoji}
          </span>
          <span className="names-person-card__name">{round.person.name}</span>
        </div>
      )}
      optionLabel={(option) => option.label}
      optionClassName="names-option names-option--letter"
      columns={3}
      celebration={{
        emoji: '🔤',
        title: 'Detetive das letras!',
        message: 'Você descobriu a primeira letra do nome de cada amigo e da professora. Muito bem!',
        seed: 103,
      }}
      onExit={onExit}
    />
  )
}

function LetterNumberGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds] = useState(() => buildLetterNumberRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [foundIds, setFoundIds] = useState([])
  const [wrongId, setWrongId] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const foundCount = countFoundTargets(round, foundIds)
  const solved = isLetterNumberRoundComplete(round, foundIds)

  useNarration(round.speech, { delay: 500, enabled: !done && !solved })

  const repeat = () => audioService.speak(round.speech)

  const chooseTile = (tile) => {
    if (locked || done || solved || foundIds.includes(tile.id)) return

    if (tile.kind === round.kind) {
      const nextFound = [...foundIds, tile.id]
      setFoundIds(nextFound)
      setWrongId(null)
      setFeedback(null)
      audioService.playSfx('match')
      audioService.speak(tile.kind === 'letter' ? `Letra ${letterNameOf(tile.value)}!` : `Número ${tile.value}!`)

      if (nextFound.length >= round.targetCount) {
        setLocked(true)
        setFeedback({
          status: 'correct',
          message: `Muito bem! Você achou ${round.label}!`,
        })
        audioService.playSfx('success')
        audioService.speak(`Muito bem! Você achou ${round.label}!`)
        awardStars(1)
        later(() => {
          if (roundIndex + 1 >= rounds.length) {
            finishWorld('nomes', 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setFoundIds([])
          setFeedback(null)
          setLocked(false)
        }, 1700)
      }
      return
    }

    setWrongId(tile.id)
    const wrongPhrase =
      tile.kind === 'letter'
        ? `Ops! A letra ${tile.value} não é número. Toque só nos números.`
        : `Ops! O número ${tile.value} não é letra. Toque só nas letras.`
    const message = `Ops! ${tile.value} é ${tile.kind === 'letter' ? 'uma letra' : 'um número'}. Procure ${round.label}.`
    setFeedback({ status: 'retry', message })
    audioService.playSfx('wrong')
    audioService.speak(wrongPhrase)
    later(() => {
      setWrongId(null)
      setFeedback((current) =>
        current?.status === 'retry' || current?.status === 'hint' ? null : current,
      )
    }, 1000)
  }

  const replay = () => {
    setFoundIds([])
    setWrongId(null)
    setFeedback(null)
    setLocked(false)
    setDone(false)
    setRoundIndex(0)
  }

  return (
    <>
      <div className="game-stage skill-game">
        <div className="round-topline">
          <ProgressDots
            total={rounds.length}
            current={roundIndex + (solved ? 1 : 0)}
            label="Tabuleiros de letras e números"
          />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          guide={round.kind === 'letter' ? '🔤' : '🔢'}
          text={`Toque só ${round.label}.`}
          caption="Letras são A, B, C. Números são 1, 2, 3."
          onRepeat={repeat}
        />

        <div className="skill-panel names-board-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">
            {round.kind === 'letter' ? 'Caça às letras' : 'Caça aos números'}
          </span>
          <span className="names-board-card__count">
            {foundCount} de {round.targetCount}
          </span>
        </div>

        <div className="names-board" aria-label={`Tabuleiro para tocar só ${round.label}`}>
          {round.tiles.map((tile) => {
            const found = foundIds.includes(tile.id)
            return (
              <button
                key={tile.id}
                type="button"
                className={`names-tile names-tile--${tile.kind} ${found ? 'is-found' : ''} ${wrongId === tile.id ? 'is-wrong' : ''}`.trim()}
                onClick={() => chooseTile(tile)}
                disabled={found || locked || done}
                aria-label={found ? `${tile.label}, encontrado` : tile.label}
              >
                <span className="names-tile__value" aria-hidden="true">
                  {tile.value}
                </span>
                {found ? (
                  <span className="names-tile__check" aria-hidden="true">
                    ✓
                  </span>
                ) : null}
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
        emoji="🔢"
        title="Letras e números!"
        message="Você separou as letras dos números em cada tabuleiro. Que esperteza!"
        stars={3}
        seed={107}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

export default function Names() {
  const world = getWorld('nomes')
  const [mode, setMode] = useState('menu')
  useStartWorld('nomes')

  const chooseMode = (item) => {
    audioService.playSfx('pop')
    audioService.speak(item.speech)
    setMode(item.mode)
  }

  const backToMenu = () => {
    audioService.playSfx('pop')
    setMode('menu')
  }

  return (
    <div className="game-page skill-page names-page" style={{ '--world-light': world?.light ?? '#fbe6f5' }}>
      <TopBar
        title="Mundo dos Nomes"
        emoji="📛"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="nomes"
            intro="Mundo dos nomes! Escolha uma brincadeira: meu nome, a primeira letra dos amigos ou letra e número."
            bubbleText="Vamos brincar com os nomes?"
            bubbleCaption="Meu nome é Samuel. Começa com a letra S!"
            items={NAMES_MODES}
            onChoose={chooseMode}
            note="Cada nome começa com uma letra. As letras são A, B, C... e os números são 1, 2, 3..."
          />
        ) : null}
        {mode === 'my-name' ? <MyNameGame onExit={backToMenu} /> : null}
        {mode === 'initial' ? <InitialGame onExit={backToMenu} /> : null}
        {mode === 'letter-number' ? <LetterNumberGame onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
