import { getCharacterImage } from '../../data/characters.js'

export default function CharacterAvatar({
  character,
  size = 'md',
  className = '',
  decorative = false,
  full = false,
}) {
  const image = getCharacterImage(character.id, { full })
  return (
    <div
      className={`character-avatar character-avatar--${size} ${className}`.trim()}
      style={{ '--char-color': character.color, '--char-light': character.light }}
      title={character.name}
    >
      {image ? (
        <img
          className="character-avatar__img"
          src={image}
          alt={decorative ? '' : character.name}
          aria-hidden={decorative || undefined}
          draggable="false"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <span
          className="character-avatar__emoji"
          role={decorative ? undefined : 'img'}
          aria-label={decorative ? undefined : character.name}
          aria-hidden={decorative || undefined}
        >
          {character.emoji}
        </span>
      )}
    </div>
  )
}
