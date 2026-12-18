import { useState } from 'react'
import { useApp } from '../../app/AppProvider.jsx'
import { getWorld } from '../../data/worlds.js'
import { useStartWorld } from '../../hooks/useStartWorld.js'
import { useNarration } from '../../hooks/useNarration.js'
import { useTimeouts } from '../../hooks/useTimeouts.js'
import { audioService } from '../../services/audio/audioService.js'
import TopBar from '../../components/layout/TopBar.jsx'
import PromptBubble from '../../components/common/PromptBubble.jsx'
import ProgressDots from '../../components/common/ProgressDots.jsx'
import FeedbackBanner from '../../components/games/FeedbackBanner.jsx'
import Celebration from '../../components/animations/Celebration.jsx'
import WorldMenu from '../../components/skills/WorldMenu.jsx'
import ChoiceRounds from '../../components/skills/ChoiceRounds.jsx'
import {
  buildFocusMatchRounds,
  buildFocusSearchRounds,
  countFoundTargets,
  isSearchRoundComplete,
} from './focusGame.js'
import '../Skills/Skills.css'

const FOCUS_MODES = [
  {
    mode: 'match',
    title: 'Ache o igual',
    description: 'Olhe bem o cartão e encontre a figura igual.',
    emoji: '🔍',
    speech: 'Vamos achar a figura igual!',
    color: '#1f8aad',
    colorDark: '#0d607d',
    light: '#def4fb',
  },
  {
    mode: 'search',
    title: 'Cace os iguais',
    description: 'Encontre todas as figuras pedidas no tabuleiro.',
    emoji: '🎯',
    speech: 'Vamos caçar todas as figuras iguais!',
    color: '#d99b00',
    colorDark: '#9a6d00',
    light: '#fff4cc',
  },
]

function FocusMatch({ onExit }) {
  return (
    <ChoiceRounds
      worldId="concentracao"
      buildRounds={buildFocusMatchRounds}
      progressLabel="Figuras iguais"
      guide="🔍"
      promptText={(round) => round.prompt}
      promptCaption="Sem pressa. Olhe cada detalhe."
      correctId={(round) => round.correctId}
      successMessage={(round, option) => `Isso! Você achou ${option.label.toLowerCase()}!`}
      successSpeech={(round, option) => `Isso! Você achou ${option.label.toLowerCase()}!`}
      retryMessage="Quase! Olhe bem o cartão e tente outra figura."
      hintMessage="Olha a figura brilhante! É essa."
      renderCard={(round) => (
        <div className="skill-panel focus-match-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">Olhe bem</span>
          <span className="focus-match-card__emoji" aria-hidden="true">
            {round.target.emoji}
          </span>
          <span className="focus-match-card__label">{round.target.label}</span>
        </div>
      )}
      renderOption={(option) => (
        <span className="skill-option__emoji" aria-hidden="true">
          {option.emoji}
        </span>
      )}
      optionClassName="focus-option"
      celebration={{
        emoji: '🎯',
        title: 'Concentração de ouro!',
        message: 'Você olhou bem e encontrou cada figura igual. Que foco!',
        seed: 51,
      }}
      onExit={onExit}
    />
  )
}

function FocusSearch({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds] = useState(() => buildFocusSearchRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [foundIds, setFoundIds] = useState([])
  const [wrongId, setWrongId] = useState(null)
  const [feedback, setFeedback] = useState(null)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const foundCount = countFoundTargets(round, foundIds)
  const solved = isSearchRoundComplete(round, foundIds)

  useNarration(round.speech, { delay: 500, enabled: !done && !solved })

  const repeat = () => audioService.speak(round.speech)

  const chooseTile = (tile) => {
    if (locked || done || solved || foundIds.includes(tile.id)) return

    if (tile.isTarget) {
      const nextFound = [...foundIds, tile.id]
      setFoundIds(nextFound)
      setWrongId(null)
      setFeedback(null)
      audioService.playSfx('match')
      audioService.speak(`${tile.label}!`)

      if (countFoundTargets(round, nextFound) >= round.targetCount) {
        setLocked(true)
        setFeedback({
          status: 'correct',
          message: `Muito bem! Você achou ${round.target.pluralPhrase} iguais!`,
        })
        audioService.playSfx('success')
        audioService.speak(`Muito bem! Você achou ${round.target.pluralPhrase} iguais!`)
        awardStars(1)
        later(() => {
          if (roundIndex + 1 >= rounds.length) {
            finishWorld('concentracao', 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setFoundIds([])
          setFeedback(null)
          setLocked(false)
        }, 1700)
      }
      return
    }

    setWrongId(tile.id)
    setFeedback({
      status: 'retry',
      message: `Ops! Essa figura não é a certa. Procure ${round.target.pluralPhrase} iguais.`,
    })
    audioService.playSfx('wrong')
    audioService.speak(`Ops! Essa figura não é a certa. Procure ${round.target.pluralPhrase} iguais.`)
    later(() => {
      setWrongId(null)
      setFeedback(null)
    }, 900)
  }

  const replay = () => {
    setFoundIds([])
    setWrongId(null)
    setFeedback(null)
    setLocked(false)
    setRoundIndex(0)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game">
        <div className="round-topline">
          <ProgressDots
            total={rounds.length}
            current={roundIndex + (solved ? 1 : 0)}
            label="Tabuleiros de concentração"
          />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          guide="🎯"
          text={`Encontre ${round.target.pluralPhrase} iguais.`}
          caption="Toque só nas figuras iguais. Olhe com calma."
          onRepeat={repeat}
        />

        <div className="skill-panel focus-search-card" style={{ '--skill-accent': round.color }}>
          <span className="skill-tag">Procure os iguais</span>
          <span className="focus-search-card__target" aria-hidden="true">
            {round.target.emoji}
          </span>
          <span className="focus-search-card__label">{round.target.plural}</span>
          <span className="focus-search-card__count">
            {foundCount} de {round.targetCount}
          </span>
        </div>

        <div className="focus-search" aria-label="Tabuleiro de figuras para encontrar os iguais">
          {round.tiles.map((tile) => {
            const found = foundIds.includes(tile.id)
            return (
              <button
                key={tile.id}
                type="button"
                className={`focus-search__tile ${found ? 'is-found' : ''} ${wrongId === tile.id ? 'is-wrong' : ''}`.trim()}
                onClick={() => chooseTile(tile)}
                disabled={found || locked || done}
                aria-label={found ? `${tile.label}, encontrado` : `Figura ${tile.label}`}
              >
                <span className="focus-search__emoji" aria-hidden="true">
                  {tile.emoji}
                </span>
                {found ? (
                  <span className="focus-search__check" aria-hidden="true">
                    ✓
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🔎"
        title="Olhos de águia!"
        message="Você encontrou todas as figuras iguais em cada tabuleiro. Que concentração!"
        stars={3}
        seed={57}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

export default function Focus() {
  const world = getWorld('concentracao')
  const [mode, setMode] = useState('menu')
  useStartWorld('concentracao')

  const chooseMode = (item) => {
    audioService.playSfx('pop')
    audioService.speak(item.speech)
    setMode(item.mode)
  }

  const backToMenu = () => {
    audioService.playSfx('pop')
    setMode('menu')
  }

  return (
    <div className="game-page skill-page focus-page" style={{ '--world-light': world?.light ?? '#def4fb' }}>
      <TopBar
        title="Mundo da Concentração"
        emoji="🎯"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="concentracao"
            intro="Mundo da concentração! Escolha uma brincadeira: achar o igual ou caçar os iguais."
            bubbleText="Vamos concentrar juntos?"
            bubbleCaption="Olhe com calma e encontre as figuras."
            items={FOCUS_MODES}
            onChoose={chooseMode}
            note="Olhar com calma é um superpoder. Você pode tentar quantas vezes quiser."
          />
        ) : null}
        {mode === 'match' ? <FocusMatch onExit={backToMenu} /> : null}
        {mode === 'search' ? <FocusSearch onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
