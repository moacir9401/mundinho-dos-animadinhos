import { useState } from 'react'
import { Check } from 'lucide-react'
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
import {
  buildCommandRounds,
  buildRoutineRounds,
  isCommandRoundComplete,
  isNextCommandStep,
  isNextRoutineStep,
  isRoutineComplete,
  nextCommandStep,
  nextRoutineStep,
} from './rotinaGame.js'
import '../Skills/Skills.css'

const ROUTINE_MODES = [
  {
    mode: 'sequence',
    title: 'Minha rotina',
    description: 'Coloque cada passo da rotina na ordem certa.',
    emoji: '🪑',
    speech: 'Vamos aprender a ordem de cada rotina, passo a passo!',
    color: '#5c8a3c',
    colorDark: '#3d6424',
    light: '#eef8e2',
  },
  {
    mode: 'commands',
    title: 'Ouça e faça',
    description: 'Escute a instrução e toque nas figuras na ordem.',
    emoji: '👂',
    speech: 'Vamos brincar de ouvir e fazer! Escute com atenção e toque nas figuras.',
    color: '#1f8aad',
    colorDark: '#0d607d',
    light: '#def4fb',
  },
]

function RoutineSequenceGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds] = useState(() => buildRoutineRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [placed, setPlaced] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const next = nextRoutineStep(round, placed.length)
  const complete = isRoutineComplete(round, placed.length)

  useNarration(round.speech, { delay: 480, enabled: !done && !complete })

  const repeat = () => audioService.speak(round.speech)

  const choose = (step) => {
    if (locked || done || complete || placed.includes(step.id)) return

    if (isNextRoutineStep(round, placed.length, step.id)) {
      const nextPlaced = [...placed, step.id]
      setPlaced(nextPlaced)
      setMistakes(0)
      setFeedback({ status: 'correct', message: step.speech })
      audioService.playSfx('match')
      audioService.speak(step.speech)

      if (nextPlaced.length >= round.steps.length) {
        setLocked(true)
        audioService.playSfx('success')
        awardStars(1)
        later(() => {
          if (roundIndex + 1 >= rounds.length) {
            finishWorld('rotina', 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setPlaced([])
          setFeedback(null)
          setLocked(false)
        }, 1800)
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setFeedback({ status: 'hint', message: `Olha o próximo passo brilhante: ${next.label}.` })
      audioService.speak(`Olha o próximo passo: ${next.label}.`)
    } else {
      setFeedback({ status: 'retry', message: `Calma! Primeiro é: ${next.label}.` })
      audioService.speak(`Calma! Primeiro é ${next.label}.`)
    }
  }

  const replay = () => {
    setRoundIndex(0)
    setPlaced([])
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game routine-game">
        <div className="round-topline">
          <ProgressDots
            total={rounds.length}
            current={roundIndex + (complete ? 1 : 0)}
            label="Rotinas do dia"
          />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          guide={round.emoji}
          text={round.title}
          caption="Toque no próximo passo da rotina."
          onRepeat={repeat}
        />

        <div className="skill-panel potty-routine" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">Minha rotina</span>
          <div className="potty-routine__track" aria-label="Passos já colocados na ordem">
            {round.steps.map((step, index) => {
              const filled = index < placed.length
              return (
                <div
                  key={step.id}
                  className={`potty-step ${filled ? 'is-filled' : ''} ${index === placed.length ? 'is-next' : ''}`.trim()}
                >
                  <span className="potty-step__number">{index + 1}</span>
                  <span className="potty-step__emoji" aria-hidden="true">
                    {filled ? step.emoji : '·'}
                  </span>
                  <span className="potty-step__label">{filled ? step.label : '...'}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="potty-options" aria-label="Escolha o próximo passo">
          {round.options.map((step) => {
            const used = placed.includes(step.id)
            return (
              <button
                key={step.id}
                type="button"
                className={`potty-option ${used ? 'is-used' : ''} ${mistakes >= 2 && step.id === next?.id ? 'is-hint' : ''}`.trim()}
                onClick={() => choose(step)}
                disabled={used || locked || done}
                aria-label={used ? `${step.label}, já usado` : step.label}
              >
                <span className="potty-option__emoji" aria-hidden="true">
                  {step.emoji}
                </span>
                <span className="potty-option__label">{step.label}</span>
                {used ? (
                  <span className="potty-option__check" aria-hidden="true">
                    <Check size={18} strokeWidth={3} />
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
        emoji="⏰"
        title="Rotina aprendida!"
        message="Você aprendeu a ordem de cada passo. Na escola e em casa, a gente faz um passo de cada vez!"
        stars={3}
        seed={131}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

function CommandsGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds] = useState(() => buildCommandRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [placedSteps, setPlacedSteps] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const next = nextCommandStep(round, placedSteps.length)
  const complete = isCommandRoundComplete(round, placedSteps.length)
  const hintTileId = mistakes >= 2 ? next?.id : null
  const usedIds = placedSteps.map((step) => step.id)

  useNarration(round.speech, { delay: 480, enabled: !done && !complete && placedSteps.length === 0 })

  const repeat = () => audioService.speak(round.speech)

  const chooseTile = (tile) => {
    if (locked || done || complete) return
    if (usedIds.includes(tile.id)) return

    if (isNextCommandStep(round, placedSteps.length, tile.id)) {
      const nextPlaced = [...placedSteps, tile]
      setPlacedSteps(nextPlaced)
      setMistakes(0)
      audioService.playSfx('match')
      audioService.speak(`${tile.label}!`)
      setFeedback({ status: 'correct', message: `Muito bem! ${tile.label}!` })

      if (nextPlaced.length >= round.steps.length) {
        setLocked(true)
        setFeedback({
          status: 'correct',
          message: 'Muito bem! Você ouviu e fez direitinho!',
        })
        audioService.playSfx('success')
        audioService.speak('Muito bem! Você ouviu e fez direitinho!')
        awardStars(1)
        later(() => {
          if (roundIndex + 1 >= rounds.length) {
            finishWorld('rotina', 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setPlacedSteps([])
          setFeedback(null)
          setMistakes(0)
          setLocked(false)
        }, 1700)
      } else {
        later(
          () =>
            setFeedback((current) => (current?.status === 'correct' ? null : current)),
          900,
        )
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setFeedback({
        status: 'hint',
        message: `Olha a figura brilhante: ${next.label}!`,
      })
      audioService.speak(`Olha a figura brilhante: ${next.label}!`)
    } else {
      setFeedback({
        status: 'retry',
        message: `Calma! Agora é ${next.label}. Ouça de novo.`,
      })
      audioService.speak(`Calma! Agora é ${next.label}.`)
    }
  }

  const replay = () => {
    setRoundIndex(0)
    setPlacedSteps([])
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game routine-game">
        <div className="round-topline">
          <ProgressDots
            total={rounds.length}
            current={roundIndex + (complete ? 1 : 0)}
            label="Instruções ouvidas"
          />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          guide="👂"
          text={round.instruction}
          caption="Ouça com atenção e toque nas figuras na ordem."
          onRepeat={repeat}
        />

        <div className="skill-panel routine-command-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">Ouça e faça</span>
          <div className="routine-command-slots" aria-label="Ordem da instrução">
            {round.steps.map((step, index) => {
              const filled = index < placedSteps.length
              return (
                <div
                  key={`${step.id}-${index}`}
                  className={`routine-command-slot ${filled ? 'is-done' : ''} ${index === placedSteps.length ? 'is-next' : ''}`.trim()}
                >
                  <span className="routine-command-slot__number">{index + 1}</span>
                  <span className="routine-command-slot__emoji" aria-hidden="true">
                    {filled ? step.emoji : '?'}
                  </span>
                  <span className="routine-command-slot__label">
                    {filled ? step.label : 'Toque aqui'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="routine-command-board" aria-label="Figuras para ouvir e fazer">
          {round.tiles.map((tile) => {
            const used = usedIds.includes(tile.id)
            const isHint = hintTileId === tile.id
            return (
              <button
                key={tile.id}
                type="button"
                className={`routine-command-tile ${used ? 'is-used' : ''} ${isHint ? 'is-hint' : ''}`.trim()}
                onClick={() => chooseTile(tile)}
                disabled={used || locked || done}
                aria-label={used ? `${tile.label}, já usado` : tile.label}
              >
                <span className="routine-command-tile__emoji" aria-hidden="true">
                  {tile.emoji}
                </span>
                <span className="routine-command-tile__label">{tile.label}</span>
                {used ? (
                  <span className="routine-command-tile__check" aria-hidden="true">
                    <Check size={17} strokeWidth={3} />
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
        emoji="👂"
        title="Ouviu e fez!"
        message="Você escutou a instrução e tocou nas figuras certas, na ordem. Que atenção!"
        stars={3}
        seed={137}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

export default function Routine() {
  const world = getWorld('rotina')
  const [mode, setMode] = useState('menu')
  useStartWorld('rotina')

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
    <div className="game-page skill-page routine-page" style={{ '--world-light': world?.light ?? '#eef8e2' }}>
      <TopBar
        title="Mundo da Rotina"
        emoji="⏰"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="rotina"
            intro="Mundo da rotina! Escolha uma brincadeira: minha rotina ou ouvir e fazer."
            bubbleText="Vamos aprender a rotina?"
            bubbleCaption="Um passo de cada vez: sentar, escutar e fazer."
            items={ROUTINE_MODES}
            onChoose={chooseMode}
            note="Na escola e em casa, a gente senta na cadeira, escuta com atenção e faz um passo de cada vez. Se precisar, pede ajuda."
          />
        ) : null}
        {mode === 'sequence' ? <RoutineSequenceGame onExit={backToMenu} /> : null}
        {mode === 'commands' ? <CommandsGame onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
