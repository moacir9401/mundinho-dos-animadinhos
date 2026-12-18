import { useState } from 'react'
import { HeartHandshake, Volume2 } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { getWorld } from '../../data/worlds.js'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import WorldMenu from '../../components/skills/WorldMenu.jsx'
import ChoiceRounds from '../../components/skills/ChoiceRounds.jsx'
import { buildFriendshipRounds, FRIENDSHIP_RULES } from './friendshipGame.js'
import '../Skills/Skills.css'

const FRIENDSHIP_MODES = [
  {
    mode: 'scenarios',
    title: 'O que é certo?',
    description: 'Escolha a atitude gentil em cada situação.',
    emoji: '🤝',
    speech: 'Vamos escolher a atitude certa para brincar com carinho!',
    color: '#e05a6d',
    colorDark: '#ac2f43',
    light: '#ffe6ea',
  },
  {
    mode: 'rules',
    title: 'Combinados da turma',
    description: 'Conheça os combinados para brincar junto.',
    emoji: '💛',
    speech: 'Vamos conhecer os combinados da turma!',
    color: '#d99b00',
    colorDark: '#9a6d00',
    light: '#fff4cc',
  },
]

function ScenarioGame({ onExit }) {
  return (
    <ChoiceRounds
      worldId="amizade"
      buildRounds={buildFriendshipRounds}
      progressLabel="Atitudes gentis"
      guide="🤝"
      promptText={(round) => round.prompt}
      promptCaption={(round) => round.title}
      correctId={(round) => round.correctId}
      successMessage={(round) => round.successMessage}
      successSpeech={(round) => round.successSpeech}
      retryMessage={(round) => round.retryMessage}
      hintMessage={(round) => round.hintMessage}
      renderCard={(round) => (
        <div className="skill-panel friendship-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">A cena</span>
          <span className="friendship-card__scene" aria-hidden="true">
            {round.sceneEmoji}
          </span>
          <span className="friendship-card__title">{round.title}</span>
        </div>
      )}
      renderOption={(option) => (
        <span className="skill-option__emoji" aria-hidden="true">
          {option.emoji}
        </span>
      )}
      columns={2}
      celebration={{
        emoji: '💛',
        title: 'Amigo gentil!',
        message: 'Você escolheu brincar com carinho, sem puxar e sem empurrar. Que amizade linda!',
        seed: 73,
      }}
      onExit={onExit}
    />
  )
}

function RulesGame({ onExit }) {
  const { finishWorld, awardStars } = useApp()
  const { later } = useTimeouts()
  const [heard, setHeard] = useState([])
  const [done, setDone] = useState(false)

  useNarration('Combinados da turma. Vamos ouvir cada combinado para brincar com carinho.', {
    delay: 480,
    enabled: !done,
  })

  const listen = (rule) => {
    audioService.playSfx('tap')
    audioService.speak(rule.speech)
    setHeard((current) => (current.includes(rule.id) ? current : [...current, rule.id]))
  }

  const finish = () => {
    if (done) return
    audioService.playSfx('success')
    finishWorld('amizade', 2)
    awardStars(1)
    later(() => setDone(true), 500)
  }

  const replay = () => {
    setHeard([])
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game">
        <PromptBubble
          guide="💛"
          text="Vamos conhecer os combinados da turma?"
          caption="Toque em cada cartão para ouvir. Combinado é coisa de amigo."
          onRepeat={() => audioService.speak('Vamos conhecer os combinados da turma?')}
        />

        <div className="friendship-rules" aria-label="Combinados da turma">
          {FRIENDSHIP_RULES.map((rule) => (
            <button
              key={rule.id}
              type="button"
              className={`friendship-rule ${heard.includes(rule.id) ? 'is-heard' : ''}`.trim()}
              onClick={() => listen(rule)}
            >
              <span className="friendship-rule__emoji" aria-hidden="true">
                {rule.emoji}
              </span>
              <span className="friendship-rule__text">
                <strong>{rule.title}</strong>
                <small>{rule.text}</small>
              </span>
              <span className="friendship-rule__listen" aria-hidden="true">
                <Volume2 size={19} strokeWidth={2.7} />
              </span>
            </button>
          ))}
        </div>

        <button type="button" className="btn btn--primary btn--big" onClick={finish}>
          <HeartHandshake size={24} strokeWidth={2.6} aria-hidden="true" />
          Combinado!
        </button>
      </div>

      <Celebration
        open={done}
        emoji="🤝"
        title="Turma dos combinados!"
        message="Agora você conhece os combinados para brincar com carinho com os amigos."
        stars={2}
        seed={77}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

export default function Friendship() {
  const world = getWorld('amizade')
  const [mode, setMode] = useState('menu')
  useStartWorld('amizade')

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
    <div className="game-page skill-page friendship-page" style={{ '--world-light': world?.light ?? '#ffe6ea' }}>
      <TopBar
        title="Mundo da Amizade"
        emoji="🤝"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="amizade"
            intro="Mundo da amizade! Escolha uma brincadeira: o que é certo ou os combinados da turma."
            bubbleText="Vamos brincar com carinho?"
            bubbleCaption="Amigo bom espera a vez e pede com jeitinho."
            items={FRIENDSHIP_MODES}
            onChoose={chooseMode}
            note="Puxar, empurrar ou bater não é legal. A gente pede, espera e cuida dos amigos."
          />
        ) : null}
        {mode === 'scenarios' ? <ScenarioGame onExit={backToMenu} /> : null}
        {mode === 'rules' ? <RulesGame onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
