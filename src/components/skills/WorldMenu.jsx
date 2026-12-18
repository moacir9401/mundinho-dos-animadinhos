import { ArrowRight, Sparkles } from 'lucide-react'
import PromptBubble from '../common/PromptBubble.jsx'
import { characterForWorld, getWorld } from '../../data/worlds.js'
import { useNarration } from '../../hooks/useNarration.js'
import { audioService } from '../../services/audio/audioService.js'

/**
 * Menu compartilhado dos novos mundos de habilidades.
 * Cada cartão leva a uma brincadeira curta, com narração e estrelinhas.
 */
export default function WorldMenu({
  worldId,
  intro,
  bubbleText,
  bubbleCaption,
  items,
  onChoose,
  note,
}) {
  const world = getWorld(worldId)
  const character = characterForWorld(worldId)

  useNarration(intro, { delay: 480 })

  return (
    <div className="game-stage skill-menu">
      <PromptBubble
        character={character}
        guide={character ? undefined : world?.emoji ?? '🌟'}
        text={bubbleText}
        caption={bubbleCaption}
        onRepeat={() => audioService.speak(intro)}
      />

      <div className="skill-menu__grid">
        {items.map((item) => (
          <button
            key={item.mode}
            type="button"
            className={`skill-menu__card ${item.className ?? ''}`.trim()}
            style={{
              '--skill-card': item.color ?? world?.color ?? '#1f8aad',
              '--skill-card-dark': item.colorDark ?? world?.colorDark ?? '#0d607d',
              '--skill-card-light': item.light ?? world?.light ?? '#def4fb',
            }}
            onClick={() => onChoose(item)}
          >
            <span className="skill-menu__icon" aria-hidden="true">
              {item.emoji}
            </span>
            <span className="skill-menu__text">
              <strong>{item.title}</strong>
              <small>{item.description}</small>
            </span>
            <span className="skill-menu__go">
              Começar
              <ArrowRight size={19} strokeWidth={2.8} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      {note ? (
        <p className="skill-menu__note">
          <Sparkles size={17} strokeWidth={2.5} aria-hidden="true" />
          {note}
        </p>
      ) : null}
    </div>
  )
}
