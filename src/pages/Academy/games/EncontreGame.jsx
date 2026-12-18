import CharacterAvatar from '../../../components/characters/CharacterAvatar.jsx'
import { buildEncontreRounds } from '../academyGames.js'
import AcademyChoiceGame from '../components/AcademyChoiceGame.jsx'

function LookCard({ round }) {
  return (
    <div
      className="skill-panel academy-card academy-card--model"
      style={{ '--skill-accent': round.color }}
    >
      <span className="skill-tag">
        {round.kind === 'different' ? 'Qual é diferente?' : 'Olhe o modelo'}
      </span>
      <div className="academy-model">
        <CharacterAvatar character={round.target} size="lg" decorative />
        <span className="academy-model__name">{round.target.name}</span>
      </div>
    </div>
  )
}

export default function EncontreGame({ game, level, ...props }) {
  const columns = level === 1 ? 2 : level === 2 ? 3 : 4
  return (
    <AcademyChoiceGame
      {...props}
      game={game}
      level={level}
      buildRounds={(chosenLevel) => buildEncontreRounds(chosenLevel)}
      progressLabel="Amigos para encontrar"
      promptText={(round) => round.prompt}
      caption="Olhe com calma e toque no amigo certo."
      successMessage={(round) =>
        round.kind === 'different'
          ? 'Isso! Você achou o amigo diferente.'
          : 'Muito bem! Você achou o amigo igual.'
      }
      successSpeech={(round) =>
        round.kind === 'different'
          ? 'Isso! Você achou o amigo diferente.'
          : `Muito bem! Você achou o ${round.target.name}.`
      }
      retryMessage="Olhe bem o modelo. Vamos tentar mais uma vez?"
      hintMessage={(round) =>
        round.kind === 'different'
          ? 'Olha o amigo brilhante: ele é diferente dos outros.'
          : 'Olha o amigo brilhante: ele é igual ao modelo.'
      }
      columns={columns}
      renderCard={(round) => <LookCard round={round} />}
      renderOption={(option) => (
        <span className="academy-character-option">
          <CharacterAvatar character={option} size="lg" decorative />
        </span>
      )}
      optionLabel={(option) => option.name}
      optionClassName="academy-option--character"
    />
  )
}
