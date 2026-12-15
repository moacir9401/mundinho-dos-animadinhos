import { SpeakButton } from './SpeakButton.jsx'
import CharacterAvatar from '../characters/CharacterAvatar.jsx'

export default function PromptBubble({ text, guide, character, onRepeat, caption, children }) {
  return (
    <section className={`prompt-bubble ${guide || character ? 'prompt-bubble--guide' : ''}`.trim()} aria-live="polite">
      {character ? (
        <div className="prompt-bubble__guide prompt-bubble__guide--avatar">
          <CharacterAvatar character={character} size="md" decorative />
        </div>
      ) : guide ? (
        <div className="prompt-bubble__guide" aria-hidden="true">
          {guide}
        </div>
      ) : null}
      <div className="prompt-bubble__bubble">
        <div className="prompt-bubble__content">
          <p className="prompt-bubble__text">{text}</p>
          {caption ? <p className="prompt-bubble__caption">{caption}</p> : null}
          {children}
        </div>
        {onRepeat ? <SpeakButton onClick={onRepeat} label="Ouvir de novo" /> : null}
      </div>
    </section>
  )
}
