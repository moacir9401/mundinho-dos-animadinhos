import { useEffect, useState } from 'react'
import { useApp } from '../../app/AppProvider.jsx'
import { getWorld } from '../../data/worlds.js'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import WorldMenu from '../../components/skills/WorldMenu.jsx'
import ChoiceRounds from '../../components/skills/ChoiceRounds.jsx'
import {
  BREATHING_CYCLES,
  BREATHING_PHASES,
  buildCalmScenarioRounds,
  buildFeelingRounds,
} from './calmGame.js'
import '../Skills/Skills.css'

const CALM_MODES = [
  {
    mode: 'feelings',
    title: 'Rostinhos',
    description: 'Olhe o rostinho e diga como o amigo está se sentindo.',
    emoji: '😊',
    speech: 'Vamos reconhecer os sentimentos! Olhe os rostinhos.',
    color: '#f2b705',
    colorDark: '#b58a00',
    light: '#fff5d6',
  },
  {
    mode: 'choices',
    title: 'Quando fico agitado',
    description: 'Escolha o que ajuda a acalmar o corpo e o coração.',
    emoji: '💙',
    speech: 'Vamos escolher o que ajuda quando o corpo fica agitado!',
    color: '#4a90d9',
    colorDark: '#2b67a8',
    light: '#e3f1ff',
  },
  {
    mode: 'breathe',
    title: 'Respire com o Coala',
    description: 'Inspire como uma flor e sopre como uma vela.',
    emoji: '🌬️',
    speech: 'Vamos respirar juntos com o Coala!',
    color: '#2ec4a6',
    colorDark: '#13856f',
    light: '#defaf4',
  },
]

function FeelingsGame({ onExit }) {
  return (
    <ChoiceRounds
      worldId="calma"
      buildRounds={buildFeelingRounds}
      progressLabel="Rostinhos"
      guide="😊"
      promptText={(round) => round.prompt}
      promptCaption="Olhe a cena e o rostinho."
      correctId={(round) => round.correctId}
      successMessage={(round) => round.successMessage}
      successSpeech={(round) => round.successSpeech}
      retryMessage={(round) => round.retryMessage}
      hintMessage={(round) => round.hintMessage}
      renderCard={(round) => (
        <div className="skill-panel calm-feeling-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">Como está o amigo?</span>
          <span className="calm-feeling-card__scene" aria-hidden="true">
            {round.sceneEmoji}
          </span>
          <span className="calm-feeling-card__text">{round.scene}</span>
        </div>
      )}
      renderOption={(option) => (
        <span className="skill-option__emoji" aria-hidden="true">
          {option.emoji}
        </span>
      )}
      columns={3}
      celebration={{
        emoji: '😊',
        title: 'Coração esperto!',
        message: 'Você reconheceu os sentimentos pelos rostinhos e pelas cenas. Muito bem!',
        seed: 121,
      }}
      onExit={onExit}
    />
  )
}

function CalmChoicesGame({ onExit }) {
  return (
    <ChoiceRounds
      worldId="calma"
      buildRounds={buildCalmScenarioRounds}
      progressLabel="Escolhas que acalmam"
      guide="💙"
      promptText={(round) => round.prompt}
      promptCaption={(round) => round.title}
      correctId={(round) => round.correctId}
      successMessage={(round) => round.successMessage}
      successSpeech={(round) => round.successSpeech}
      retryMessage={(round) => round.retryMessage}
      hintMessage={(round) => round.hintMessage}
      renderCard={(round) => (
        <div className="skill-panel calm-choice-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">A cena</span>
          <span className="calm-choice-card__scene" aria-hidden="true">
            {round.sceneEmoji}
          </span>
          <span className="calm-choice-card__title">{round.title}</span>
        </div>
      )}
      renderOption={(option) => (
        <span className="skill-option__emoji" aria-hidden="true">
          {option.emoji}
        </span>
      )}
      columns={2}
      celebration={{
        emoji: '💙',
        title: 'Escolhas que acalmam!',
        message: 'Você escolheu respirar, pedir ajuda e cuidar dos amigos. Seu coração fica tranquilo.',
        seed: 123,
      }}
      onExit={onExit}
    />
  )
}

function BreathingGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const [phase, setPhase] = useState('idle')
  const [cycle, setCycle] = useState(0)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)

  const phaseInfo = BREATHING_PHASES[phase] ?? null

  useNarration('Respire com o Coala. Toque em começar quando quiser. Não tem pressa.', {
    delay: 480,
    enabled: !done && !running,
  })

  useEffect(() => {
    if (!running || done) return undefined
    const current = BREATHING_PHASES[phase]
    if (!current) return undefined

    audioService.speak(current.speech)
    const timer = window.setTimeout(() => {
      if (phase === 'in') {
        setPhase('out')
        return
      }
      if (cycle + 1 >= BREATHING_CYCLES) {
        setRunning(false)
        setPhase('idle')
        audioService.playSfx('success')
        audioService.speak('Muito bem! Seu corpo está mais calmo. Você respirou com o Coala!')
        awardStars(1)
        finishWorld('calma', 3)
        setDone(true)
        return
      }
      setCycle((currentCycle) => currentCycle + 1)
      setPhase('in')
    }, current.durationMs)

    return () => window.clearTimeout(timer)
  }, [running, phase, cycle, done, awardStars, finishWorld])

  const start = () => {
    audioService.playSfx('pop')
    setCycle(0)
    setPhase('in')
    setRunning(true)
  }

  const stop = () => {
    audioService.playSfx('tap')
    setRunning(false)
    setPhase('idle')
    setCycle(0)
    audioService.speak('Tudo bem. A gente respira quando quiser.')
  }

  const replay = () => {
    setDone(false)
    setCycle(0)
    setPhase('in')
    setRunning(true)
  }

  const repeat = () => {
    if (running && phaseInfo) {
      audioService.speak(phaseInfo.speech)
    } else {
      audioService.speak('Respire com o Coala. Toque em começar quando quiser. Não tem pressa.')
    }
  }

  return (
    <>
      <div className="game-stage skill-game calm-breath-game">
        <ProgressDots
          total={BREATHING_CYCLES}
          current={done ? BREATHING_CYCLES : Math.min(cycle, BREATHING_CYCLES - 1)}
          label="Respirações"
        />

        <PromptBubble
          guide="🐨"
          text={running && phaseInfo ? phaseInfo.text : 'Vamos respirar com o Coala?'}
          caption={
            running
              ? `Rodada ${cycle + 1} de ${BREATHING_CYCLES}`
              : 'Inspire como uma flor e sopre como uma vela.'
          }
          onRepeat={repeat}
        />

        <div
          className={`calm-breath ${running && phaseInfo ? `is-${phase}` : ''}`.trim()}
          style={{ '--breath-duration': `${phaseInfo?.durationMs ?? 3500}ms` }}
        >
          <span className="calm-breath__halo" aria-hidden="true" />
          {running && phaseInfo ? (
            <span key={`${cycle}-${phase}`} className="calm-breath__circle" aria-hidden="true">
              {phaseInfo.emoji}
            </span>
          ) : (
            <span className="calm-breath__circle calm-breath__circle--idle" aria-hidden="true">
              🐨
            </span>
          )}
        </div>

        <p className="calm-breath__hint" aria-live="polite">
          {running && phaseInfo
            ? phaseInfo.text
            : done
              ? 'Que calma! Você conseguiu.'
              : 'Toque em começar para respirar junto.'}
        </p>

        <div className="calm-breath__cycles" aria-label={`Respirações feitas: ${cycle} de ${BREATHING_CYCLES}`}>
          {Array.from({ length: BREATHING_CYCLES }, (_, index) => (
            <span
              key={index}
              className={`calm-breath__dot ${index < cycle || done ? 'is-done' : ''} ${running && index === cycle ? 'is-current' : ''}`.trim()}
              aria-hidden="true"
            >
              {index < cycle || done ? '🌟' : '💨'}
            </span>
          ))}
        </div>

        {running ? (
          <button type="button" className="btn btn--soft btn--big" onClick={stop}>
            Parar por agora
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--big" onClick={start}>
            <span aria-hidden="true">🌬️</span>
            {done ? 'Respirar de novo' : 'Começar a respirar'}
          </button>
        )}
      </div>

      <Celebration
        open={done}
        emoji="🐨"
        title="Calma no coração!"
        message="Você respirou fundo com o Coala. Quando ficar agitado, pode respirar assim de novo."
        stars={3}
        seed={127}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

export default function Calm() {
  const world = getWorld('calma')
  const [mode, setMode] = useState('menu')
  useStartWorld('calma')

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
    <div className="game-page skill-page calm-page" style={{ '--world-light': world?.light ?? '#e3f1ff' }}>
      <TopBar
        title="Mundo da Calma"
        emoji="🌈"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="calma"
            intro="Mundo da calma! Escolha uma brincadeira: rostinhos, quando fico agitado ou respirar com o Coala."
            bubbleText="Vamos cuidar do coração?"
            bubbleCaption="Sentir tudo bem. Respirar fundo ajuda quando o corpo fica agitado."
            items={CALM_MODES}
            onChoose={chooseMode}
            note="Não existe sentimento errado. Quando o corpo fica agitado, a gente respira, pede ajuda e escolhe com calma."
          />
        ) : null}
        {mode === 'feelings' ? <FeelingsGame onExit={backToMenu} /> : null}
        {mode === 'choices' ? <CalmChoicesGame onExit={backToMenu} /> : null}
        {mode === 'breathe' ? <BreathingGame onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
