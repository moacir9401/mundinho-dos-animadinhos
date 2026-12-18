import { useState } from 'react'
import { Hand, Sparkles } from 'lucide-react'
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
import BodyFigure from './BodyFigure.jsx'
import {
  BODY_PARTS,
  BODY_PARTS_BY_ID,
  buildBodyQuizRounds,
  buildBodySpaceRounds,
} from './corpoGame.js'
import '../Skills/Skills.css'

const BODY_MODES = [
  {
    mode: 'explore',
    title: 'Conhecer o corpo',
    description: 'Toque nas partes do corpo para ouvir o nome.',
    emoji: '🧒',
    speech: 'Vamos conhecer as partes do corpo! Toque na figura.',
    color: '#0e9f8f',
    colorDark: '#087266',
    light: '#dff7f2',
  },
  {
    mode: 'quiz',
    title: 'Achar as partes',
    description: 'Ouça o nome e toque na parte certa do corpo.',
    emoji: '👆',
    speech: 'Vamos achar as partes do corpo! Ouça e toque na figura.',
    color: '#3a86ff',
    colorDark: '#1f5fc7',
    light: '#e3edff',
  },
  {
    mode: 'space',
    title: 'Meu espacinho',
    description: 'Mãos gentis e espaço para cada amigo.',
    emoji: '🙌',
    speech: 'Vamos aprender a cuidar do nosso espacinho e dos amigos!',
    color: '#8b6ce8',
    colorDark: '#5c3fb8',
    light: '#eee9ff',
  },
]

function BodyExplorer({ onPlay }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [foundIds, setFoundIds] = useState([])
  const [selected, setSelected] = useState(null)
  const [done, setDone] = useState(false)

  useNarration('Vamos conhecer as partes do corpo! Toque na figura para ouvir o nome.', {
    delay: 480,
    enabled: !done,
  })

  const select = (part) => {
    if (done) return
    setSelected(part.id)
    audioService.playSfx('tap')
    audioService.speak(part.speech)

    if (foundIds.includes(part.id)) return
    const nextFound = [...foundIds, part.id]
    setFoundIds(nextFound)
    if (nextFound.length >= BODY_PARTS.length) {
      setDone(true)
      audioService.playSfx('success')
      finishWorld('corpo', 3)
      awardStars(1)
      later(() => audioService.speak('Muito bem! Você conheceu o corpo todo!'), 600)
    }
  }

  const replay = () => {
    setFoundIds([])
    setSelected(null)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game body-game">
        <PromptBubble
          guide="🧒"
          text="Vamos conhecer o corpo?"
          caption="Toque em cada parte da figura para ouvir o nome."
          onRepeat={() =>
            audioService.speak('Vamos conhecer as partes do corpo! Toque na figura para ouvir o nome.')
          }
        />

        <div className="skill-panel body-card" style={{ '--skill-accent': '#0e9f8f' }}>
          <div className="body-card__head">
            <span className="skill-tag">
              <Sparkles size={16} strokeWidth={2.6} aria-hidden="true" />
              {foundIds.length} de {BODY_PARTS.length} partes
            </span>
            <span className="body-card__label">
              {selected ? BODY_PARTS_BY_ID[selected]?.label : 'Toque na figura'}
            </span>
          </div>
          <BodyFigure foundIds={foundIds} onSelect={select} />
        </div>

        <button type="button" className="btn btn--primary btn--big" onClick={onPlay}>
          <Hand size={23} strokeWidth={2.6} aria-hidden="true" />
          Brincar de achar as partes
        </button>
      </div>

      <Celebration
        open={done}
        emoji="🧒"
        title="Corpo conhecido!"
        message="Você tocou e ouviu o nome de cada parte do corpo. Que demais!"
        stars={3}
        seed={91}
        onReplay={replay}
        onExit={onPlay}
        exitLabel="Brincar de achar as partes"
      />
    </>
  )
}

function BodyQuiz({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds] = useState(() => buildBodyQuizRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [foundIds, setFoundIds] = useState([])
  const [wrongId, setWrongId] = useState(null)
  const [hintId, setHintId] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const part = BODY_PARTS_BY_ID[round.partId]
  const solved = foundIds.includes(round.partId)

  useNarration(round.speech, { delay: 480, enabled: !done && !solved })

  const repeat = () => audioService.speak(round.speech)

  const choosePart = (tapped) => {
    if (locked || done || solved) return

    if (tapped.id === round.partId) {
      setLocked(true)
      setWrongId(null)
      setHintId(null)
      setFoundIds((current) => (current.includes(tapped.id) ? current : [...current, tapped.id]))
      setFeedback({ status: 'correct', message: `Muito bem! ${tapped.label}!` })
      audioService.playSfx('success')
      audioService.speak(`Muito bem! ${tapped.label}!`)
      awardStars(1)
      later(() => {
        if (roundIndex + 1 >= rounds.length) {
          finishWorld('corpo', 3)
          setDone(true)
          return
        }
        setRoundIndex((current) => current + 1)
        setFeedback(null)
        setMistakes(0)
        setLocked(false)
      }, 1500)
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    setWrongId(tapped.id)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setHintId(round.partId)
      setFeedback({ status: 'hint', message: `Olha a parte brilhante: ${round.label}!` })
      audioService.speak(`Olha a parte brilhante: ${round.label}!`)
    } else {
      setFeedback({ status: 'retry', message: `Quase! Procure: ${round.label}.` })
      audioService.speak(`Quase! Procure: ${round.label}.`)
    }
    later(() => {
      setWrongId(null)
      setFeedback((current) =>
        current?.status === 'retry' || current?.status === 'hint' ? null : current,
      )
    }, 850)
  }

  const replay = () => {
    setRoundIndex(0)
    setFoundIds([])
    setWrongId(null)
    setHintId(null)
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game body-game">
        <div className="round-topline">
          <ProgressDots total={rounds.length} current={roundIndex + (solved ? 1 : 0)} label="Partes do corpo" />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          guide={part?.emoji ?? '👆'}
          text={round.question}
          caption="Olhe a figura e toque na parte certa."
          onRepeat={repeat}
        />

        <div className="skill-panel body-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">Ache na figura</span>
          <BodyFigure
            foundIds={foundIds}
            hintId={hintId}
            wrongId={wrongId}
            priorityId={round.partId}
            disabled={locked || done}
            onSelect={choosePart}
          />
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="👆"
        title="Corpo esperto!"
        message="Você ouviu o nome e encontrou cada parte do corpo. Muito bem!"
        stars={3}
        seed={93}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

function BodySpace({ onExit }) {
  return (
    <ChoiceRounds
      worldId="corpo"
      buildRounds={buildBodySpaceRounds}
      progressLabel="Espaço e cuidado"
      guide="🙌"
      promptText={(round) => round.prompt}
      promptCaption={(round) => round.title}
      correctId={(round) => round.correctId}
      successMessage={(round) => round.successMessage}
      successSpeech={(round) => round.successSpeech}
      retryMessage={(round) => round.retryMessage}
      hintMessage={(round) => round.hintMessage}
      renderCard={(round) => (
        <div className="skill-panel body-scene-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">A cena</span>
          <span className="body-scene-card__scene" aria-hidden="true">
            {round.sceneEmoji}
          </span>
          <span className="body-scene-card__title">{round.title}</span>
        </div>
      )}
      renderOption={(option) => (
        <span className="skill-option__emoji" aria-hidden="true">
          {option.emoji}
        </span>
      )}
      columns={2}
      celebration={{
        emoji: '🙌',
        title: 'Mãos gentis!',
        message: 'Você cuidou do seu espacinho e dos amigos. Mãos gentis deixam todo mundo feliz.',
        seed: 97,
      }}
      onExit={onExit}
    />
  )
}

export default function Body() {
  const world = getWorld('corpo')
  const [mode, setMode] = useState('menu')
  useStartWorld('corpo')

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
    <div className="game-page skill-page body-page" style={{ '--world-light': world?.light ?? '#dff7f2' }}>
      <TopBar
        title="Mundo do Corpo"
        emoji="🧒"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="corpo"
            intro="Mundo do corpo! Escolha uma brincadeira: conhecer o corpo, achar as partes ou aprender sobre o meu espacinho."
            bubbleText="Vamos conhecer o corpo e cuidar dos amigos?"
            bubbleCaption="Toque nas partes do corpo e descubra como ficar perto sem empurrar."
            items={BODY_MODES}
            onChoose={chooseMode}
            note="Cada um tem o seu espacinho. Mãos gentis, sem puxar, empurrar ou pular em cima dos amigos."
          />
        ) : null}
        {mode === 'explore' ? <BodyExplorer onPlay={() => setMode('quiz')} /> : null}
        {mode === 'quiz' ? <BodyQuiz onExit={backToMenu} /> : null}
        {mode === 'space' ? <BodySpace onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
