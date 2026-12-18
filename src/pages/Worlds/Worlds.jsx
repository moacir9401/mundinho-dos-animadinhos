import { useNavigate } from 'react-router-dom'
import { ArrowRight, Star } from 'lucide-react'
import TopBar from '../../components/layout/TopBar.jsx'
import CharacterAvatar from '../../components/characters/CharacterAvatar.jsx'
import { WORLDS, characterForWorld } from '../../data/worlds.js'
import { CHARACTERS_BY_ID, getGroupImage } from '../../data/characters.js'
import { useApp } from '../../app/AppProvider.jsx'
import { audioService } from '../../services/audio/audioService.js'
import './Worlds.css'

export default function Worlds() {
  const navigate = useNavigate()
  const { progress } = useApp()

  const adventureWorld = WORLDS.find((world) => world.id === 'aventuras')
  const otherWorlds = WORLDS.filter((world) => world.id !== 'aventuras')
  const groupImage = getGroupImage()
  const dino = CHARACTERS_BY_ID.dino

  const open = (world) => {
    audioService.playSfx('pop')
    audioService.speak(`${world.speech}!`)
    navigate(world.route)
  }

  const openAcademy = () => {
    audioService.playSfx('pop')
    audioService.speak('Academia dos Animadinhos! Dez jogos para aprender brincando.')
    navigate('/academia')
  }

  return (
    <div className="worlds-page screen">
      <div className="worlds-deco" aria-hidden="true">
        <span className="worlds-deco__blob worlds-deco__blob--1" />
        <span className="worlds-deco__blob worlds-deco__blob--2" />
        <span className="worlds-deco__star worlds-deco__star--1">⭐</span>
        <span className="worlds-deco__star worlds-deco__star--2">✨</span>
      </div>

      <TopBar title="Escolha um mundinho" emoji="🌈" backTo="/" backLabel="Voltar para o início" />

      <main className="worlds-content">
        <section className="worlds-intro">
          <CharacterAvatar character={dino} size="md" className="worlds-intro__avatar" decorative />
          <div className="worlds-intro__bubble">
            <h1>Onde vamos brincar?</h1>
            <p>Toque em um mundinho para começar</p>
          </div>
        </section>

        {adventureWorld ? (
          <button
            type="button"
            className="adventure-banner"
            style={{
              '--world-color': adventureWorld.color,
              '--world-dark': adventureWorld.colorDark,
              '--world-light': adventureWorld.light,
            }}
            onClick={() => open(adventureWorld)}
          >
            <span className="adventure-banner__art adventure-banner__art--photo" aria-hidden="true">
              {groupImage ? (
                <img src={groupImage} alt="" />
              ) : (
                <span className="adventure-banner__map">🗺️</span>
              )}
            </span>
            <span className="adventure-banner__text">
              <span className="adventure-banner__tag">Novas histórias</span>
              <strong>{adventureWorld.title}</strong>
              <small>{adventureWorld.description}</small>
            </span>
            <span className="adventure-banner__go">
              <span>Vamos!</span>
              <ArrowRight size={22} strokeWidth={2.8} aria-hidden="true" />
            </span>
          </button>
        ) : null}

        <button
          type="button"
          className="adventure-banner academy-banner"
          style={{
            '--world-color': '#7c5cff',
            '--world-dark': '#472a9e',
            '--world-light': '#efeaff',
          }}
          onClick={openAcademy}
        >
          <span className="adventure-banner__art" aria-hidden="true">
            <span className="adventure-banner__map">🎓</span>
          </span>
          <span className="adventure-banner__text">
            <span className="adventure-banner__tag">Novidade</span>
            <strong>Academia dos Animadinhos</strong>
            <small>10 jogos para aprender brincando, com 3 níveis cada.</small>
          </span>
          <span className="adventure-banner__go">
            <span>Entrar</span>
            <ArrowRight size={22} strokeWidth={2.8} aria-hidden="true" />
          </span>
        </button>

        <div className="worlds-title-row">
          <h2>Mais mundinhos</h2>
          <span className="worlds-title-row__count" aria-label={`${otherWorlds.length} mundos`}>
            {otherWorlds.length}
            <Star size={15} fill="currentColor" strokeWidth={0} aria-hidden="true" />
          </span>
        </div>

        <div className="worlds-grid">
          {otherWorlds.map((world) => {
            const activity = progress.activities[world.id]
            const buddy = characterForWorld(world.id)
            return (
              <button
                key={world.id}
                type="button"
                className={`world-card ${activity?.completed ? 'is-completed' : ''}`}
                style={{
                  '--world-color': world.color,
                  '--world-dark': world.colorDark,
                  '--world-light': world.light,
                }}
                onClick={() => open(world)}
              >
                <span className="world-card__blob">
                  <span className="world-card__emoji" aria-hidden="true">
                    {world.emoji}
                  </span>
                  {buddy ? (
                    <span className="world-card__companion world-card__companion--art" aria-hidden="true">
                      <CharacterAvatar character={buddy} size="sm" decorative />
                    </span>
                  ) : null}
                </span>
                <span className="world-card__body">
                  <span className="world-card__name">{world.title}</span>
                  <span className="world-card__description">{world.description}</span>
                </span>
                {activity?.completed ? (
                  <span className="world-card__stamp" aria-label="Mundo já concluído">
                    ★
                  </span>
                ) : null}
                <span className="world-card__go" aria-hidden="true">
                  <ArrowRight size={20} strokeWidth={2.8} />
                </span>
              </button>
            )
          })}
        </div>

        <p className="worlds-note">Escolha com calma. Você pode voltar quando quiser 💛</p>
      </main>
    </div>
  )
}
