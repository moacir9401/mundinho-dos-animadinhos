import { buildCuidarRounds } from '../academyGames.js'
import AcademySequenceGame from '../components/AcademySequenceGame.jsx'

export default function CuidarGame({ game, level, ...props }) {
  return (
    <AcademySequenceGame
      {...props}
      game={game}
      level={level}
      buildRounds={(chosenLevel) => buildCuidarRounds(chosenLevel)}
      progressLabel="Rotinas"
      promptText={(round) => `Vamos organizar: ${round.title}`}
      caption="Toque no próximo passo da rotina."
      successText="Rotina organizada! Muito bem!"
    />
  )
}
