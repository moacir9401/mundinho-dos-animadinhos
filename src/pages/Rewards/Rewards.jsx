import { useNavigate } from 'react-router-dom'
import { ArrowRight, Award, Check, Lock, Paintbrush, Sparkles, Star, Trophy } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useNarration } from '../../hooks/useNarration.js'
import { WORLDS } from '../../data/worlds.js'
import { ANIMALS } from '../../data/animals.js'
import { ADVENTURES } from '../../data/adventures.js'
import { BADGES } from '../../services/progress/progressService.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import { CHARACTERS_BY_ID } from '../../data/characters.js'
import CharacterAvatar from '../../components/characters/CharacterAvatar.jsx'
import './Rewards.css'

export default function Rewards() {
  const navigate = useNavigate()
  const { progress, badges, completedWorlds } = useApp()
  const earnedIds = new Set(badges.map((badge) => badge.id))
  const nextBadge = BADGES.find((badge) => !earnedIds.has(badge.id)) ?? null
  const discoveredAnimals = ANIMALS.filter((animal) => progress.animalsDiscovered.includes(animal.id))
  const completedAdventures = ADVENTURES.filter((adventure) =>
    progress.adventuresCompleted.includes(adventure.id),
  )
  const coelhinha = CHARACTERS_BY_ID.coelhinha

  useNarration(
    `Olha, Samuel! Você já tem ${progress.stars} estrelinhas! Que orgulho!`,
    { delay: 600 },
  )

  const speak = () => {
    audioService.playSfx('star')
    audioService.speak(
      `Você tem ${progress.stars} estrelinhas e ${badges.length} conquistas! Você completou ${completedWorlds.length} mundinhos!`,
    )
  }

  return (
    <div className="game-page rewards-page">
      <TopBar title="Minhas estrelinhas" emoji="⭐" backTo="/" backLabel="Voltar para o início" />
      <div className="game-content rewards-content">
        <div className="game-stage game-stage--top rewards-stage">
          <section className="rewards-hero">
            <div className="rewards-hero__star" aria-hidden="true">
              <Star size={54} fill="#ffd23f" strokeWidth={2.4} />
              <span className="rewards-hero__sparkle rewards-hero__sparkle--1">✨</span>
              <span className="rewards-hero__sparkle rewards-hero__sparkle--2">⭐</span>
            </div>
            <div className="rewards-hero__text">
              <p className="rewards-eyebrow">Minha coleção do Mundinho</p>
              <h1>
                {progress.stars} <span>estrelinhas</span>
              </h1>
              <p>Ganhei brincando, descobrindo e ajudando os Animadinhos.</p>
              <button type="button" className="btn btn--yellow btn--small" onClick={speak}>
                <Sparkles size={18} strokeWidth={2.6} aria-hidden="true" />
                Ouvir minhas conquistas
              </button>
            </div>
            {coelhinha ? (
              <div className="rewards-hero__friend" aria-hidden="true">
                <CharacterAvatar character={coelhinha} size="lg" decorative />
              </div>
            ) : null}
          </section>

          <div className="rewards-stats">
            <div className="rewards-stat">
              <span className="rewards-stat__emoji" aria-hidden="true">🌟</span>
              <strong>{progress.starsEarned}</strong>
              <span>estrelinhas ganhas</span>
            </div>
            <div className="rewards-stat">
              <span className="rewards-stat__emoji" aria-hidden="true">🌍</span>
              <strong>{completedWorlds.length}/{WORLDS.length}</strong>
              <span>mundinhos completos</span>
            </div>
            <div className="rewards-stat">
              <span className="rewards-stat__emoji" aria-hidden="true">🐾</span>
              <strong>{discoveredAnimals.length}/{ANIMALS.length}</strong>
              <span>animais conhecidos</span>
            </div>
            <div className="rewards-stat">
              <span className="rewards-stat__emoji" aria-hidden="true">🖼️</span>
              <strong>{progress.drawings.length}</strong>
              <span>desenhos guardados</span>
            </div>
          </div>

          <section className="rewards-section" aria-labelledby="badges-title">
            <div className="rewards-section__head">
              <h2 id="badges-title">
                <Award size={22} strokeWidth={2.4} aria-hidden="true" />
                Minhas conquistas
              </h2>
              <span className="rewards-section__count">
                {badges.length} de {BADGES.length}
              </span>
            </div>

            {nextBadge ? (
              <div className="rewards-next">
                <span className="rewards-next__lock" aria-hidden="true">
                  <Lock size={18} strokeWidth={2.6} />
                </span>
                <span>
                  <small>Próxima conquista</small>
                  <strong>
                    {nextBadge.emoji} {nextBadge.title}
                  </strong>
                  <span>{nextBadge.description}</span>
                </span>
              </div>
            ) : (
              <div className="rewards-next rewards-next--all">
                <Trophy size={22} strokeWidth={2.4} aria-hidden="true" />
                Você conquistou todas as estrelinhas do Mundinho!
              </div>
            )}

            <div className="rewards-badges">
              {BADGES.map((badge) => {
                const earned = earnedIds.has(badge.id)
                return (
                  <div
                    key={badge.id}
                    className={`rewards-badge ${earned ? 'is-earned' : 'is-locked'}`.trim()}
                  >
                    <span className="rewards-badge__emoji" aria-hidden="true">
                      {earned ? badge.emoji : '🔒'}
                    </span>
                    <span className="rewards-badge__text">
                      <strong>{badge.title}</strong>
                      <small>{badge.description}</small>
                    </span>
                    {earned ? (
                      <span className="rewards-badge__check" aria-label="Conquistada">
                        <Check size={15} strokeWidth={3} aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </section>

          <div className="rewards-grid">
            <section className="rewards-panel" aria-labelledby="worlds-done-title">
              <h2 id="worlds-done-title">Mundinhos visitados</h2>
              <div className="rewards-worlds">
                {WORLDS.map((world) => {
                  const done = completedWorlds.includes(world.id)
                  const visited = progress.worldsVisited.includes(world.id)
                  return (
                    <span
                      key={world.id}
                      className={`rewards-world ${done ? 'is-done' : visited ? 'is-visited' : ''}`.trim()}
                      title={`${world.shortTitle}: ${done ? 'completo' : visited ? 'visitado' : 'ainda não visitado'}`}
                    >
                      <span aria-hidden="true">{world.emoji}</span>
                      {world.shortTitle}
                    </span>
                  )
                })}
              </div>
            </section>

            <section className="rewards-panel" aria-labelledby="animals-title">
              <h2 id="animals-title">Meus animais</h2>
              {discoveredAnimals.length ? (
                <div className="rewards-animals">
                  {discoveredAnimals.map((animal) => (
                    <span key={animal.id} className="rewards-animal" title={animal.name}>
                      <span aria-hidden="true">{animal.emoji}</span>
                      <small>{animal.name}</small>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="rewards-empty">Visite o Mundo dos Animais para conhecer os bichinhos.</p>
              )}
            </section>
          </div>

          <section className="rewards-section" aria-labelledby="adventures-done-title">
            <div className="rewards-section__head">
              <h2 id="adventures-done-title">
                <Trophy size={21} strokeWidth={2.4} aria-hidden="true" />
                Aventuras vividas
              </h2>
              <span className="rewards-section__count">
                {completedAdventures.length} de {ADVENTURES.length}
              </span>
            </div>
            <div className="rewards-adventures">
              {ADVENTURES.map((adventure) => {
                const done = progress.adventuresCompleted.includes(adventure.id)
                return (
                  <span
                    key={adventure.id}
                    className={`rewards-adventure ${done ? 'is-done' : ''}`.trim()}
                  >
                    <span className="rewards-adventure__emoji" aria-hidden="true">
                      {adventure.emoji}
                    </span>
                    <span>{adventure.title}</span>
                    {done ? (
                      <span className="rewards-adventure__stamp">
                        <Star size={13} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                        vivida
                      </span>
                    ) : (
                      <Lock size={14} strokeWidth={2.4} aria-hidden="true" />
                    )}
                  </span>
                )
              })}
            </div>
          </section>

          {progress.drawings.length ? (
            <section className="rewards-section" aria-labelledby="drawings-title">
              <div className="rewards-section__head">
                <h2 id="drawings-title">
                  <Paintbrush size={21} strokeWidth={2.4} aria-hidden="true" />
                  Meus desenhos
                </h2>
                <span className="rewards-section__count">{progress.drawings.length}</span>
              </div>
              <div className="rewards-drawings">
                {progress.drawings.slice(0, 4).map((drawing) => (
                  <figure key={drawing.id} className="rewards-drawing">
                    <img src={drawing.dataUrl} alt="Desenho guardado no Mundinho" />
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          <div className="rewards-cta">
            <button type="button" className="btn btn--primary btn--big" onClick={() => navigate('/mundos')}>
              Continuar brincando
              <ArrowRight size={24} strokeWidth={2.8} aria-hidden="true" />
            </button>
            <button type="button" className="btn btn--soft btn--big" onClick={() => navigate('/pintura')}>
              <Paintbrush size={23} strokeWidth={2.6} aria-hidden="true" />
              Fazer um desenho
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
