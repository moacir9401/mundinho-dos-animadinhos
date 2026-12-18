import { useNavigate } from 'react-router-dom'
import { Play, Sparkles, ArrowRight } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { CHARACTERS, CHARACTERS_BY_ID } from '../../data/characters.js'
import { WORLDS } from '../../data/worlds.js'
import CharacterAvatar from '../../components/characters/CharacterAvatar.jsx'
import SceneBackground from '../../components/layout/SceneBackground.jsx'
import StarCounter from '../../components/common/StarCounter.jsx'
import AudioToggle from '../../components/common/AudioToggle.jsx'
import ParentsEntry from '../../components/parents/ParentsEntry.jsx'
import { audioService } from '../../services/audio/audioService.js'
import { useGamepad } from '../../hooks/useGamepad.js'
import ControllerHints from '../../components/common/ControllerHints.jsx'
import { useEffect } from 'react'
import './Home.css'

const QUICK_WORLD_IDS = ['cores', 'letras', 'leitura', 'animais', 'memoria']
const friendOrder = ['dino', 'coelhinha', 'corujinha', 'cachorrinho', 'pintinho', 'coala', 'monstrinho']
const dino = CHARACTERS_BY_ID.dino

export default function Home() {
  const navigate = useNavigate()
  const { progress } = useApp()
  const friends = friendOrder
    .map((id) => CHARACTERS.find((character) => character.id === id))
    .filter(Boolean)
  const quickWorlds = QUICK_WORLD_IDS.map((id) => WORLDS.find((world) => world.id === id)).filter(Boolean)
  const last = progress.lastActivity

  useEffect(() => {
    // Só fala ao voltar para casa (o primeiro carregamento depende de um gesto).
    const timer = window.setTimeout(() => {
      if (audioService.unlocked) {
        audioService.speak('Oi, Samuel! Eu sou o Dino! Vamos brincar?', { interrupt: true })
      }
    }, 650)
    return () => window.clearTimeout(timer)
  }, [])

  const { isNavigating, gamepadIndex } = useGamepad({
    onBack: () => navigate('/mundos'),
  })

  const greet = () => {
    audioService.playSfx('pop')
    audioService.speak(`Oi, Samuel! Eu sou o ${dino.name}. Vamos brincar com a turma dos Animadinhos?`)
  }

  const sayFriend = (character) => {
    audioService.playSfx('tap')
    audioService.speak(`${character.name} diz: ${character.greeting}`)
  }

  const openWorld = (world) => {
    audioService.playSfx('pop')
    audioService.speak(world.speech)
    navigate(world.route)
  }

  return (
    <div className="home">
      <SceneBackground />

      <header className="home__top">
        <div className="home__brand">
          <span className="home__brand-star" aria-hidden="true">
            ⭐
          </span>
          <span className="home__brand-text">
            <strong>Mundinho</strong>
            <small>dos Animadinhos</small>
          </span>
        </div>
        <div className="home__top-actions">
          <StarCounter stars={progress.stars} />
          <AudioToggle />
        </div>
      </header>

      <main className="home__main">
        <div className="home__bubble-wrap">
          <button
            type="button"
            className="home__bubble"
            onClick={greet}
            aria-label="Ouvir o Dino: Oi, Samuel! Vamos brincar com a turma dos Animadinhos?"
          >
            <span className="home__bubble-avatar">
              <CharacterAvatar character={dino} size="md" decorative />
            </span>
            <span className="home__bubble-text">
              <span className="home__hello">Oi, Samuel!</span>
              <span className="home__question">Vamos brincar?</span>
            </span>
            <span className="home__bubble-sparkle" aria-hidden="true">
              <Sparkles size={20} strokeWidth={2.4} />
            </span>
          </button>
        </div>

        <div className="home__friends" aria-label="Os Animadinhos esperando o Samuel">
          {friends.map((character, index) => (
            <button
              key={character.id}
              type="button"
              className="home__friend"
              style={{ '--friend-delay': `${index * 0.28}s`, '--friend-rot': `${index % 2 === 0 ? -4 : 4}deg` }}
              onClick={() => sayFriend(character)}
              aria-label={`Ouvir o ${character.name}`}
            >
              <CharacterAvatar character={character} size="md" decorative />
              <span className="home__friend-name">{character.name}</span>
            </button>
          ))}
          <span className="home__friend-flower" aria-hidden="true">
            🌷
          </span>
        </div>

        <div className="home__cta-area">
          <button type="button" className="btn btn--primary btn--huge home__play" onClick={() => navigate('/mundos')}>
            <span className="home__play-icon" aria-hidden="true">
              <Play size={28} strokeWidth={0} fill="currentColor" />
            </span>
            Vamos brincar!
          </button>

          {last ? (
            <button type="button" className="home__continue" onClick={() => navigate(last.route)}>
              <span className="home__continue-emoji" aria-hidden="true">
                {last.emoji}
              </span>
              <span className="home__continue-text">
                <small>Continuar</small>
                <strong>{last.shortLabel}</strong>
              </span>
              <ArrowRight size={22} strokeWidth={2.6} aria-hidden="true" />
            </button>
          ) : (
            <p className="home__hint">
              <Sparkles size={16} strokeWidth={2.4} aria-hidden="true" />
              Escolha um mundinho e ganhe estrelinhas
            </p>
          )}
        </div>

        <button
          type="button"
          className="home__academy"
          onClick={() => {
            audioService.playSfx('pop')
            audioService.speak('Academia dos Animadinhos! Dez jogos para aprender brincando.')
            navigate('/academia')
          }}
        >
          <span className="home__academy-icon" aria-hidden="true">
            🎓
          </span>
          <span className="home__academy-text">
            <strong>Academia dos Animadinhos</strong>
            <small>10 jogos · 3 níveis</small>
          </span>
          <ArrowRight size={21} strokeWidth={2.8} aria-hidden="true" />
        </button>

        <div className="home__quick">
          {quickWorlds.map((world) => (
            <button
              key={world.id}
              type="button"
              className="home__quick-item"
              style={{ '--quick-color': world.color, '--quick-light': world.light }}
              onClick={() => openWorld(world)}
            >
              <span className="home__quick-emoji" aria-hidden="true">
                {world.emoji}
              </span>
              <span className="home__quick-label">{world.shortTitle}</span>
            </button>
          ))}
        </div>
      </main>

      <ControllerHints isNavigating={isNavigating} visible={gamepadIndex >= 0} />

      <footer className="home__footer">
        <ParentsEntry />
        <p className="home__provisional">Personagens originais do Mundinho · feito com carinho para o Samuel</p>
      </footer>
    </div>
  )
}
