import { buildConversandoRounds } from '../academyGames.js'
import AcademyChoiceGame from '../components/AcademyChoiceGame.jsx'

function SceneCard({ round }) {
  return (
    <div
      className="skill-panel academy-card academy-card--scene"
      style={{ '--skill-accent': round.color }}
    >
      <span className="skill-tag">Ouça e escolha</span>
      <span className="academy-scene" aria-hidden="true">
        {round.scene}
      </span>
    </div>
  )
}

export default function ConversandoGame({ game, level, ...props }) {
  const columns = level === 3 ? 2 : 3
  return (
    <AcademyChoiceGame
      {...props}
      game={game}
      level={level}
      buildRounds={(chosenLevel) => buildConversandoRounds(chosenLevel)}
      progressLabel="Perguntas"
      promptText={(round) => round.prompt}
      caption="Ouça a pergunta e toque na figura certa."
      successMessage="Muito bem! Você ouviu e achou!"
      successSpeech={(round, option) => `Muito bem! ${option.label}!`}
      retryMessage="Ouça de novo e olhe as figuras. Vamos tentar outra vez?"
      hintMessage="Olha a figura brilhante. Ouça de novo com calma."
      columns={columns}
      renderCard={(round) => <SceneCard round={round} />}
      optionLabel={(option) => option.label}
    />
  )
}
