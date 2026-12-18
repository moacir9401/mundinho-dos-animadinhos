import { useEffect, useState } from 'react'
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
  WAIT_ROUNDS,
  buildTurnRounds,
  isQueueComplete,
  nextFriend,
} from './patienceGame.js'
import '../Skills/Skills.css'

const PATIENCE_MODES = [
  {
    mode: 'wait',
    title: 'Espere florescer',
    description: 'Espere a flor brilhar e só então colha.',
    emoji: '🌷',
    speech: 'Vamos esperar a flor florescer!',
    color: '#e05a6d',
    colorDark: '#ac2f43',
    light: '#ffe6ea',
  },
  {
    mode: 'turns',
    title: 'A vez de cada amigo',
    description: 'Respeite a fila e deixe cada amigo brincar.',
    emoji: '🐢',
    speech: 'Vamos esperar a vez de cada amigo!',
    color: '#6f9f3d',
    colorDark: '#4b7324',
    light: '#edf8df',
  },
]

function WaitGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [roundIndex, setRoundIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const [collected, setCollected] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [done, setDone] = useState(false)

  const round = WAIT_ROUNDS[roundIndex]
  const roundSolved = collected.includes(round.id)

  useNarration(round.speech, { delay: 450, enabled: !done && !roundSolved })

  useEffect(() => {
    if (done || roundSolved) return undefined
    setReady(false)
    const timer = window.setTimeout(() => {
      setReady(true)
      setFeedback(null)
      audioService.playSfx('star')
      audioService.speak(`Agora! A ${round.label} floresceu. Pode colher!`)
    }, round.waitMs)
    return () => window.clearTimeout(timer)
  }, [done, round.id, round.label, round.waitMs, roundSolved])

  const collect = () => {
    if (done || roundSolved) return

    if (!ready) {
      audioService.playSfx('tap')
      setFeedback({
        status: 'retry',
        message: 'Calma! A flor ainda está crescendo. Espere o brilho.',
      })
      audioService.speak('Calma! A flor ainda está crescendo. Espere o brilho.')
      return
    }

    setReady(false)
    audioService.playSfx('success')
    setFeedback({
      status: 'correct',
      message: `Muito bem! Você esperou e colheu a ${round.label}!`,
    })
    audioService.speak(`Muito bem! Você esperou com paciência e colheu a ${round.label}.`)
    awardStars(1)
    setCollected((current) => [...current, round.id])

    if (roundIndex + 1 >= WAIT_ROUNDS.length) {
      finishWorld('paciencia', 3)
      later(() => setDone(true), 1400)
      return
    }

    later(() => {
      setRoundIndex((current) => current + 1)
      setFeedback(null)
    }, 1600)
  }

  const replay = () => {
    setRoundIndex(0)
    setReady(false)
    setCollected([])
    setFeedback(null)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game">
        <div className="round-topline">
          <ProgressDots
            total={WAIT_ROUNDS.length}
            current={roundIndex + (roundSolved ? 1 : 0)}
            label="Flores colhidas"
          />
          <span className="round-count">
            {roundIndex + 1} de {WAIT_ROUNDS.length}
          </span>
        </div>

        <PromptBubble
          guide="🐢"
          text="Espere a flor florescer."
          caption="Respire fundo. A flor vai brilhar quando estiver pronta."
          onRepeat={() => audioService.speak(round.speech)}
        />

        <div
          className={`patience-garden ${ready ? 'is-ready' : ''}`.trim()}
          style={{ '--wait-time': `${round.waitMs}ms`, '--flower-color': round.color }}
        >
          <span className="patience-garden__sun" aria-hidden="true">
            ☀️
          </span>
          <div className="patience-garden__pot" aria-hidden="true">
            <span className="patience-garden__plant">{ready ? round.bloom : round.bud}</span>
          </div>
          <div className="patience-garden__bar" aria-hidden="true">
            <span key={round.id} style={{ animationDuration: `${round.waitMs}ms` }} />
          </div>
          <p className="patience-garden__hint" aria-live="polite">
            {ready
              ? 'Agora! A flor está pronta para colher.'
              : 'Respire fundo... a flor está crescendo.'}
          </p>
        </div>

        <button
          type="button"
          className={`btn btn--big patience-collect ${ready ? 'is-ready' : ''}`.trim()}
          onClick={collect}
          aria-disabled={!ready}
        >
          {ready ? '🌸 Colher a flor' : '⏳ Esperar...'}
        </button>

        <div
          className="patience-bouquet"
          aria-label={`Flores colhidas: ${collected.length} de ${WAIT_ROUNDS.length}`}
        >
          {WAIT_ROUNDS.map((item) => (
            <span
              key={item.id}
              className={`patience-bouquet__flower ${collected.includes(item.id) ? 'is-picked' : ''}`.trim()}
              aria-hidden="true"
            >
              {item.bloom}
            </span>
          ))}
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🌷"
        title="Jardim florido!"
        message="Você esperou com calma e colheu todas as flores. Que paciência!"
        stars={3}
        seed={63}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

function TurnGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds] = useState(() => buildTurnRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [served, setServed] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const next = nextFriend(round.queue, served)
  const queueDone = isQueueComplete(round.queue, served)

  useNarration(round.speech, { delay: 500, enabled: !done && !queueDone })

  const choose = (friend) => {
    if (locked || done || queueDone) return

    if (friend.id === next.id) {
      const nextServed = served + 1
      setServed(nextServed)
      setMistakes(0)
      setFeedback(null)
      audioService.playSfx('match')
      audioService.speak(`${friend.name} foi brincar!`)

      if (nextServed >= round.queue.length) {
        setLocked(true)
        setFeedback({ status: 'correct', message: 'Todos brincaram na sua vez! Muito bem!' })
        audioService.playSfx('success')
        audioService.speak('Muito bem! Todos os amigos brincaram na sua vez.')
        awardStars(1)
        later(() => {
          if (roundIndex + 1 >= rounds.length) {
            finishWorld('paciencia', 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setServed(0)
          setFeedback(null)
          setLocked(false)
        }, 1700)
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setFeedback({
        status: 'hint',
        message: `Olha quem está na frente: ${next.name}!`,
      })
      audioService.speak(`Olha quem está na frente da fila: ${next.name}.`)
    } else {
      setFeedback({
        status: 'retry',
        message: `Calma! Primeiro é a vez de ${next.name}.`,
      })
      audioService.speak(`Calma! Primeiro é a vez de ${next.name}.`)
    }
  }

  const replay = () => {
    setServed(0)
    setRoundIndex(0)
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
            current={roundIndex + (queueDone ? 1 : 0)}
            label="Filas dos amigos"
          />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          guide="🐢"
          text="Espere a vez de cada amigo."
          caption="Toque no amigo que está na frente da fila."
          onRepeat={() => audioService.speak(round.speech)}
        />

        <div className="skill-panel patience-queue-card">
          <span className="skill-tag">Fila dos amigos</span>
          <div className="patience-queue">
            {round.queue.map((friend, index) => {
              const isServed = index < served
              const isNext = index === served
              return (
                <button
                  key={`${round.id}-${friend.id}`}
                  type="button"
                  className={`patience-friend ${isServed ? 'is-served' : ''} ${isNext ? 'is-next' : ''} ${isNext && mistakes >= 2 ? 'is-hint' : ''}`.trim()}
                  onClick={() => choose(friend)}
                  disabled={isServed || locked || done}
                  aria-label={
                    isServed
                      ? `${friend.name}, já brincou`
                      : isNext
                        ? `${friend.name}, é o próximo da fila`
                        : friend.name
                  }
                >
                  <span className="patience-friend__emoji" aria-hidden="true">
                    {friend.emoji}
                  </span>
                  <span className="patience-friend__name">{friend.name}</span>
                  {isServed ? (
                    <span className="patience-friend__check" aria-hidden="true">
                      ✓
                    </span>
                  ) : isNext ? (
                    <span className="patience-friend__arrow" aria-hidden="true">
                      ➜
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
          <p className="patience-queue__hint">Quem está na frente da fila?</p>
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🐢"
        title="Vez de cada um!"
        message="Você esperou a vez dos amigos e brincou junto com carinho."
        stars={3}
        seed={69}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

export default function Patience() {
  const world = getWorld('paciencia')
  const [mode, setMode] = useState('menu')
  useStartWorld('paciencia')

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
    <div className="game-page skill-page patience-page" style={{ '--world-light': world?.light ?? '#edf8df' }}>
      <TopBar
        title="Mundo da Paciência"
        emoji="🐢"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="paciencia"
            intro="Mundo da paciência! Escolha uma brincadeira: esperar a flor florescer ou esperar a vez dos amigos."
            bubbleText="Vamos esperar com calma?"
            bubbleCaption="Sem pressa. Cada coisa tem o seu tempo."
            items={PATIENCE_MODES}
            onChoose={chooseMode}
            note="Esperar também é uma forma de brincar. Respire fundo e vá no seu ritmo."
          />
        ) : null}
        {mode === 'wait' ? <WaitGame onExit={backToMenu} /> : null}
        {mode === 'turns' ? <TurnGame onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
