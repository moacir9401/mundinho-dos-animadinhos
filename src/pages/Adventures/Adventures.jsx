import { useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Map, Star } from 'lucide-react'
import { useApp } from '../../app/AppProvider.jsx'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { ADVENTURES } from '../../data/adventures.js'
import { CHARACTERS_BY_ID, getGroupImage } from '../../data/characters.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import CharacterAvatar from '../../components/characters/CharacterAvatar.jsx'
import './Adventures.css'

const INTRO =
  'Aventuras dos Animadinhos! Escolha uma história: esconde-esconde, festa das frutas ou a casinha dos brinquedos.'

export default function Adventures() {
  const navigate = useNavigate()
  const { progress } = useApp()
  useStartWorld('aventuras')
  useNarration(INTRO, { delay: 520 })
  const dino = CHARACTERS_BY_ID.dino
  const groupImage = getGroupImage()
  const totalDone = ADVENTURES.filter((adventure) =>
    progress.adventuresCompleted.includes(adventure.id),
  ).length

  const open = (adventure) => {
    audioService.playSfx('pop')
    audioService.speak(adventure.title)
    navigate(adventure.route)
  }

  return (
    <div className="game-page adventures-page">
      <TopBar title="Aventuras dos Animadinhos" emoji="🗺️" backTo="/mundos" />
      <div className="game-content adventures-content">
        <div className="game-stage game-stage--top adventures-stage">
          <PromptBubble
            character={dino}
            text="Vamos viver uma aventura?"
            caption="Escolha uma história para brincar."
            onRepeat={() => audioService.speak(INTRO)}
          />

          <div className="adventure-hero">
            <div className="adventure-hero__art">
              {groupImage ? (
                <img src={groupImage} alt="Os Animadinhos reunidos na floresta" draggable="false" />
              ) : (
                <span className="adventure-hero__fallback" aria-hidden="true">
                  🦕 🐰 🦉
                </span>
              )}
            </div>
            <div className="adventure-hero__text">
              <span className="adventure-hero__eyebrow">
                <Map size={16} strokeWidth={2.6} aria-hidden="true" />
                Histórias para brincar
              </span>
              <strong>Três aventuras esperando pelo Samuel</strong>
              <span className="adventure-hero__progress">
                <Star size={17} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                {totalDone} de {ADVENTURES.length} concluídas
              </span>
            </div>
          </div>

          <div className="adventure-list" aria-label="Escolher uma aventura">
            {ADVENTURES.map((adventure, index) => {
              const done = progress.adventuresCompleted.includes(adventure.id)
              return (
                <button
                  key={adventure.id}
                  type="button"
                  className={`adventure-card ${done ? 'is-done' : ''}`.trim()}
                  style={{
                    '--adv-color': adventure.color,
                    '--adv-light': adventure.light,
                    '--adv-delay': `${index * 0.08}s`,
                  }}
                  onClick={() => open(adventure)}
                >
                  <span className="adventure-card__emoji" aria-hidden="true">
                    {adventure.emoji}
                  </span>
                  <span className="adventure-card__body">
                    <span className="adventure-card__title">{adventure.title}</span>
                    <span className="adventure-card__subtitle">{adventure.subtitle}</span>
                    <span className="adventure-card__meta">
                      {done ? (
                        <>
                          <Check size={15} strokeWidth={3} aria-hidden="true" />
                          Já vivida
                        </>
                      ) : (
                        <>
                          {adventure.steps} passinhos
                          <span aria-hidden="true">·</span>
                          {adventure.id === 'esconde-esconde'
                            ? 'procurar'
                            : adventure.id === 'festa-das-frutas'
                              ? 'escolher'
                              : 'guardar'}
                        </>
                      )}
                    </span>
                  </span>
                  <span className="adventure-card__avatar" aria-hidden="true">
                    {adventure.id === 'esconde-esconde' ? (
                      <CharacterAvatar character={CHARACTERS_BY_ID.coala} size="sm" decorative />
                    ) : adventure.id === 'festa-das-frutas' ? (
                      <CharacterAvatar character={CHARACTERS_BY_ID.coelhinha} size="sm" decorative />
                    ) : (
                      <CharacterAvatar character={CHARACTERS_BY_ID.cachorrinho} size="sm" decorative />
                    )}
                  </span>
                  <span className="adventure-card__go" aria-hidden="true">
                    <ArrowRight size={20} strokeWidth={2.8} />
                  </span>
                </button>
              )
            })}
          </div>

          <p className="adventures-note">
            Cada aventura guarda uma estrelinha especial no fim. Divirta-se!
          </p>
        </div>
      </div>
    </div>
  )
}
