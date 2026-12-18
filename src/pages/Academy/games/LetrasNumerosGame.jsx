import { buildLetrasRounds } from '../academyGames.js'
import AcademyChoiceGame from '../components/AcademyChoiceGame.jsx'

function LetrasCard({ round }) {
  const { card } = round
  const accent = round.color ?? '#b0489a'

  if (card.kind === 'initial') {
    return (
      <div className="skill-panel academy-card" style={{ '--skill-accent': accent }}>
        <span className="skill-tag">Qual é a letra inicial?</span>
        <span className="academy-card__emoji" aria-hidden="true">
          {card.emoji}
        </span>
        <span className="academy-card__word">{card.word}</span>
      </div>
    )
  }

  if (card.kind === 'count') {
    return (
      <div className="skill-panel academy-card" style={{ '--skill-accent': accent }}>
        <span className="skill-tag">Quantos?</span>
        <div className="academy-count" aria-hidden="true">
          {Array.from({ length: card.count }, (_, index) => (
            <span key={index} className="academy-count__item">
              {card.emoji}
            </span>
          ))}
        </div>
      </div>
    )
  }

  if (card.kind === 'word') {
    const letters = card.word.split('')
    return (
      <div className="skill-panel academy-card" style={{ '--skill-accent': accent }}>
        <span className="skill-tag">Qual letra completa?</span>
        <span className="academy-card__emoji" aria-hidden="true">
          {card.emoji}
        </span>
        <div className="academy-word" aria-label={card.word}>
          {letters.map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className={`academy-word__letter ${index === card.missingIndex ? 'is-blank' : ''}`.trim()}
            >
              {index === card.missingIndex ? '?' : letter}
            </span>
          ))}
        </div>
      </div>
    )
  }

  if (card.kind === 'sequence') {
    return (
      <div className="skill-panel academy-card" style={{ '--skill-accent': accent }}>
        <span className="skill-tag">Qual vem depois?</span>
        <div className="academy-sequence" aria-label={`Sequência: ${card.numbers.join(', ')}`}>
          {card.numbers.map((number) => (
            <span key={number} className="academy-sequence__number">
              {number}
            </span>
          ))}
          <span className="academy-sequence__number is-blank">?</span>
        </div>
      </div>
    )
  }

  return (
    <div className="skill-panel academy-card" style={{ '--skill-accent': accent }}>
      <span className="skill-tag">Letra minúscula</span>
      <div className="academy-case">
        <span className="academy-case__letter">{card.letter}</span>
        <span className="academy-case__arrow" aria-hidden="true">
          →
        </span>
        <span className="academy-case__blank">?</span>
      </div>
    </div>
  )
}

export default function LetrasNumerosGame({ game, level, ...props }) {
  return (
    <AcademyChoiceGame
      {...props}
      game={game}
      level={level}
      buildRounds={(chosenLevel) => buildLetrasRounds(chosenLevel)}
      progressLabel="Letras e números"
      promptText={(round) => round.prompt}
      caption="Olhe com calma e toque na resposta certa."
      successMessage="Muito bem! Você acertou!"
      successSpeech={(round, option) => `Muito bem! ${option.label}!`}
      retryMessage="Olhe com calma e tente de novo."
      hintMessage="Olha a resposta brilhante!"
      columns={3}
      renderCard={(round) => <LetrasCard round={round} />}
      renderOption={(option) => (
        <span className="academy-option__value">{option.display}</span>
      )}
      optionLabel={(option) => option.label}
      optionClassName="academy-option--value"
    />
  )
}
