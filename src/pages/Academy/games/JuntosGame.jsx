import { buildJuntosRounds } from '../academyGames.js'
import AcademyChoiceGame from '../components/AcademyChoiceGame.jsx'

function JuntosCard({ round }) {
  return (
    <div
      className="skill-panel academy-card academy-card--scene"
      style={{ '--skill-accent': '#e05a6d' }}
    >
      <span className="skill-tag">{round.title}</span>
      <span className="academy-scene" aria-hidden="true">
        {round.sceneEmoji}
      </span>
    </div>
  )
}

export default function JuntosGame({ game, level, ...props }) {
  return (
    <AcademyChoiceGame
      {...props}
      game={game}
      level={level}
      buildRounds={(chosenLevel) => buildJuntosRounds(chosenLevel)}
      progressLabel="Cenas de amizade"
      promptText={(round) => round.prompt}
      caption="Escolha a atitude gentil."
      correctId={(round) => round.answerId}
      successMessage={(round) => round.successMessage}
      successSpeech={(round) => round.successSpeech}
      retryMessage={(round) => round.retryMessage}
      hintMessage={(round) => round.hintMessage}
      columns={2}
      renderCard={(round) => <JuntosCard round={round} />}
      optionLabel={(option) => option.label}
    />
  )
}
