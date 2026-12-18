import { buildHistoriaRounds } from '../academyGames.js'
import AcademySequenceGame from '../components/AcademySequenceGame.jsx'

export default function HistoriaGame({ game, level, ...props }) {
  return (
    <AcademySequenceGame
      {...props}
      game={game}
      level={level}
      buildRounds={(chosenLevel) => buildHistoriaRounds(chosenLevel)}
      progressLabel="Histórias"
      promptText={(round) => `Organize a história: ${round.title}`}
      caption="Toque no que acontece primeiro e depois no próximo."
      successText="História completa! Muito bem!"
    />
  )
}
