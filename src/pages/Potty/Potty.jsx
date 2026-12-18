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
import InteractiveStory from '../../components/skills/InteractiveStory.jsx'
import {
  POTTY_STORY,
  buildRoutineRounds,
  isNextRoutineStep,
  isRoutineComplete,
  nextRoutineStep,
} from './pottyGame.js'
import '../Skills/Skills.css'

const POTTY_MODES = [
  {
    mode: 'story',
    title: 'A história do penico',
    description: 'Uma historinha com o Pintinho, com calma e carinho.',
    emoji: '📖',
    speech: 'Vamos ouvir a história do penico do Pintinho!',
    color: '#8b6ce8',
    colorDark: '#5c3fb8',
    light: '#eee9ff',
  },
  {
    mode: 'routine',
    title: 'A rotina do penico',
    description: 'Coloque cada passo da rotina na ordem certa.',
    emoji: '🚽',
    speech: 'Vamos aprender a rotina do penico, passo a passo!',
    color: '#1f8aad',
    colorDark: '#0d607d',
    light: '#def4fb',
  },
]

function RoutineGame({ onExit }) {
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

  useNarration(round.speech, { delay: 500, enabled: !done && !complete })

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
            finishWorld('desfralde', 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setPlaced([])
          setFeedback(null)
          setLocked(false)
        }, 1900)
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setFeedback({
        status: 'hint',
        message: `Olha o próximo passo brilhante: ${next.label}.`,
      })
      audioService.speak(`Olha o próximo passo: ${next.label}.`)
    } else {
      setFeedback({
        status: 'retry',
        message: `Calma! Primeiro é: ${next.label}.`,
      })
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
      <div className="game-stage skill-game">
        <div className="round-topline">
          <ProgressDots
            total={rounds.length}
            current={roundIndex + (complete ? 1 : 0)}
            label="Rotinas do penico"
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
          <span className="skill-tag">Rotina do penico</span>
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
        emoji="🚽"
        title="Rotina aprendida!"
        message="Você aprendeu cada passo do penico. Se escapar um pouquinho, tudo bem: a gente tenta de novo."
        stars={3}
        seed={81}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

export default function Potty() {
  const world = getWorld('desfralde')
  const [mode, setMode] = useState('menu')
  useStartWorld('desfralde')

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
    <div className="game-page skill-page potty-page" style={{ '--world-light': world?.light ?? '#eee9ff' }}>
      <TopBar
        title="Mundo do Desfralde"
        emoji="🚽"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="desfralde"
            intro="Mundo do desfralde! Escolha a história do penico ou a rotina do penico."
            bubbleText="Vamos aprender o penico sem pressa?"
            bubbleCaption="Avisar, sentar, limpar e lavar as mãos."
            items={POTTY_MODES}
            onChoose={chooseMode}
            note="Não existe pressa nem vergonha. Se escapar um pouquinho, tudo bem: a gente tenta de novo."
          />
        ) : null}
        {mode === 'story' ? (
          <InteractiveStory
            story={POTTY_STORY}
            worldId="desfralde"
            guide="🐥"
            onExit={backToMenu}
            celebration={{
              emoji: '🌟',
              title: 'História terminada!',
              message: 'O Pintinho aprendeu a usar o penico. Você também pode aprender com calma!',
              seed: 83,
            }}
          />
        ) : null}
        {mode === 'routine' ? <RoutineGame onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
