import { useState } from 'react'
import { Check } from 'lucide-react'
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
import {
  LEGO_COLORS,
  PEG_CARDS,
  buildBlockRounds,
  buildLegoRounds,
  isBlockRoundComplete,
  isLegoRoundComplete,
  isNextBlock,
  isNextLegoColor,
  nextBlock,
  nextLegoColor,
} from './fineMotorGame.js'
import '../Skills/Skills.css'

const FINE_MOTOR_MODES = [
  {
    mode: 'pegs',
    title: 'Pregadores',
    description: 'Aperte o pregador e prenda as roupas no varal.',
    emoji: '🧷',
    speech: 'Vamos apertar o pregador e prender as roupas no varal!',
    color: '#d97706',
    colorDark: '#a15404',
    light: '#fff3dc',
  },
  {
    mode: 'lego',
    title: 'Encaixe o Lego',
    description: 'Encaixe cada peça da torre na cor certa.',
    emoji: '🧱',
    speech: 'Vamos encaixar os Legos uns nos outros!',
    color: '#3a86ff',
    colorDark: '#1f5fc7',
    light: '#e3edff',
  },
  {
    mode: 'blocks',
    title: 'Empilhe os blocos',
    description: 'Monte a torre do bloco maior para o menor.',
    emoji: '🪵',
    speech: 'Vamos empilhar os blocos do maior para o menor!',
    color: '#6f9f3d',
    colorDark: '#4b7324',
    light: '#edf8df',
  },
]

function PegGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [pinned, setPinned] = useState(0)
  const [squeezing, setSqueezing] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const currentCard = PEG_CARDS[pinned] ?? null
  const allPinned = pinned >= PEG_CARDS.length

  useNarration('Vamos prender as roupas no varal. Aperte o pregador para abrir e fechar.', {
    delay: 480,
    enabled: !done,
  })

  const squeeze = () => {
    if (locked || done || squeezing || !currentCard) return
    const card = currentCard
    const nextPinned = pinned + 1
    setSqueezing(true)
    setPinned(nextPinned)
    setFeedback({
      status: 'correct',
      message: `Clique! Você prendeu a ${card.label} no varal!`,
    })
    audioService.playSfx('match')
    audioService.speak(`Clique! Você prendeu a ${card.label} no varal!`)
    awardStars(1)
    later(() => setSqueezing(false), 430)

    if (nextPinned >= PEG_CARDS.length) {
      setLocked(true)
      audioService.playSfx('success')
      later(() => {
        finishWorld('dedinhos', 3)
        setDone(true)
      }, 1200)
    }
  }

  const replay = () => {
    setPinned(0)
    setSqueezing(false)
    setFeedback(null)
    setLocked(false)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game">
        <div className="round-topline">
          <ProgressDots total={PEG_CARDS.length} current={pinned} label="Roupas no varal" />
          <span className="round-count">
            {pinned} de {PEG_CARDS.length}
          </span>
        </div>

        <PromptBubble
          guide="🤏"
          text="Aperte o pregador para prender a roupa."
          caption="Abra e feche os dedinhos com força, bem devagar."
          onRepeat={() => audioService.speak('Aperte o pregador. Abre e fecha, com calma.')}
        />

        <div className="skill-panel fine-line-card" style={{ '--skill-accent': '#d97706' }}>
          <span className="skill-tag">Varal das roupas</span>
          <div
            className="fine-clothesline"
            aria-label={`Roupas penduradas: ${pinned} de ${PEG_CARDS.length}`}
          >
            <span className="fine-clothesline__rope" aria-hidden="true" />
            {PEG_CARDS.map((item, index) => {
              const hung = index < pinned
              return (
                <div
                  key={item.id}
                  className={`fine-clothesline__item ${hung ? 'is-hung' : ''}`.trim()}
                  style={{ '--card-color': item.color, '--card-dark': item.dark }}
                >
                  {hung ? (
                    <span className="fine-clothesline__peg" aria-hidden="true" />
                  ) : null}
                  <span className="fine-clothesline__emoji" aria-hidden="true">
                    {hung ? item.emoji : '·'}
                  </span>
                  <span className="fine-clothesline__label">{hung ? item.label : '...'}</span>
                </div>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          className={`btn btn--big fine-peg-btn ${squeezing ? 'is-squeezing' : ''}`.trim()}
          style={{ '--peg-color': currentCard?.color ?? '#6f9f3d', '--peg-dark': currentCard?.dark ?? '#4b7324' }}
          onClick={squeeze}
          disabled={locked || done || allPinned}
          aria-label={
            allPinned ? 'Todas as roupas estão penduradas' : `Apertar o pregador para prender a ${currentCard?.label}`
          }
        >
          <span className="fine-peg-btn__icon" aria-hidden="true">
            <span className="fine-peg__stick fine-peg__stick--left" />
            <span className="fine-peg__stick fine-peg__stick--right" />
            <span className="fine-peg__spring" />
          </span>
          <span className="fine-peg-btn__text">
            {allPinned ? 'Varal cheio!' : `Aperte o pregador (${pinned + 1} de ${PEG_CARDS.length})`}
          </span>
        </button>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji="🧦"
        title="Varal colorido!"
        message="Você apertou o pregador e prendeu todas as roupas. Seus dedinhos trabalharam muito!"
        stars={3}
        seed={111}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

function LegoGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds] = useState(() => buildLegoRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [placed, setPlaced] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const placedCount = placed.length
  const nextColorId = nextLegoColor(round, placedCount)
  const nextColor = nextColorId ? LEGO_COLORS[nextColorId] : null
  const complete = isLegoRoundComplete(round, placedCount)

  useNarration(
    roundIndex === 0
      ? 'Vamos encaixar os Legos uns nos outros. Toque no Lego da cor pedida.'
      : round.speech,
    { delay: 480, enabled: !done && placedCount === 0 },
  )

  const chooseColor = (colorId) => {
    if (locked || done || complete) return
    const color = LEGO_COLORS[colorId]
    if (!color) return

    if (isNextLegoColor(round, placedCount, colorId)) {
      const nextPlaced = [...placed, colorId]
      setPlaced(nextPlaced)
      setMistakes(0)
      audioService.playSfx('match')
      audioService.speak(`Encaixe! ${color.name}!`)
      setFeedback({ status: 'correct', message: `Encaixe! ${color.name}!` })

      if (nextPlaced.length >= round.sequence.length) {
        setLocked(true)
        const allDone = roundIndex + 1 >= rounds.length
        setFeedback({ status: 'correct', message: 'Torre de Lego pronta! Muito bem!' })
        audioService.playSfx('success')
        audioService.speak('Muito bem! A torre de Lego ficou pronta!')
        awardStars(1)
        later(() => {
          if (allDone) {
            finishWorld('dedinhos', 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setPlaced([])
          setFeedback(null)
          setLocked(false)
        }, 1600)
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setFeedback({ status: 'hint', message: `Olha a cor brilhante: ${nextColor.name}!` })
      audioService.speak(`Olha a cor brilhante: ${nextColor.name}!`)
    } else {
      setFeedback({ status: 'retry', message: `Agora precisa do Lego ${nextColor.name}.` })
      audioService.speak(`Agora precisa do Lego ${nextColor.name}. Tente de novo.`)
    }
    later(
      () =>
        setFeedback((current) =>
          current?.status === 'retry' || current?.status === 'hint' ? null : current,
        ),
      2200,
    )
  }

  const repeat = () => {
    if (done || complete) return
    audioService.speak(`Encaixe o Lego ${nextColor?.name}.`)
  }

  const replay = () => {
    setRoundIndex(0)
    setPlaced([])
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game">
        <div className="round-topline">
          <ProgressDots
            total={rounds.length}
            current={roundIndex + (complete ? 1 : 0)}
            label="Torres de Lego"
          />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          guide="🧱"
          text={complete ? 'Torre pronta!' : `Encaixe o Lego ${nextColor?.name ?? ''}.`}
          caption="Toque na peça da cor certa para encaixar."
          onRepeat={repeat}
        />

        <div className="skill-panel fine-lego-card" style={{ '--skill-accent': '#3a86ff' }}>
          <span className="skill-tag">Encaixe o Lego</span>
          <div
            className="fine-lego-stack"
            aria-label={`Peças encaixadas: ${placedCount} de ${round.sequence.length}`}
          >
            <div className="fine-lego-stack__bricks">
              {round.sequence.map((colorId, index) => {
                const color = LEGO_COLORS[colorId]
                const isPlaced = index < placedCount
                return (
                  <span
                    key={`${round.id}-${index}`}
                    className={`lego-brick ${isPlaced ? 'is-placed' : 'is-ghost'}`.trim()}
                    style={{
                      '--brick': color.hex,
                      '--brick-dark': color.dark,
                    }}
                  >
                    {isPlaced ? (
                      <span className="lego-brick__studs" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                    ) : null}
                  </span>
                )
              })}
            </div>
            <span className="fine-lego-stack__base" aria-hidden="true" />
          </div>
          <span className="fine-lego-card__count">
            {placedCount} de {round.sequence.length} peças
          </span>
        </div>

        <div className="fine-lego-options" aria-label="Peças de Lego por cor">
          {round.options.map((colorId) => {
            const color = LEGO_COLORS[colorId]
            const isHint = mistakes >= 2 && colorId === nextColorId
            return (
              <button
                key={colorId}
                type="button"
                className={`fine-lego-option ${isHint ? 'is-hint' : ''}`.trim()}
                style={{ '--brick': color.hex, '--brick-dark': color.dark }}
                onClick={() => chooseColor(colorId)}
                disabled={locked || done || complete}
                aria-label={`Lego ${color.name}`}
              >
                <span className="fine-lego-option__brick" aria-hidden="true">
                  <span className="lego-brick__studs">
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
                <span className="fine-lego-option__label">{color.name}</span>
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
        emoji="🧱"
        title="Torres encaixadas!"
        message="Você encaixou cada Lego na cor certa e montou três torres. Que capricho!"
        stars={3}
        seed={113}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

function BlocksGame({ onExit }) {
  const { awardStars, finishWorld } = useApp()
  const { later } = useTimeouts()
  const [rounds] = useState(() => buildBlockRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [placedIds, setPlacedIds] = useState([])
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)

  const round = rounds[roundIndex]
  const next = nextBlock(round, placedIds)
  const complete = isBlockRoundComplete(round, placedIds)
  const blockById = Object.fromEntries(round.blocks.map((block) => [block.id, block]))

  useNarration(round.speech, {
    delay: 480,
    enabled: !done && !complete && placedIds.length === 0,
  })

  const repeat = () => {
    if (done || complete || !next) return
    audioService.speak(`${round.speech} Agora, toque no bloco ${next.sizeLabel}.`)
  }

  const chooseBlock = (block) => {
    if (locked || done || complete || placedIds.includes(block.id)) return

    if (isNextBlock(round, placedIds, block.id)) {
      const nextPlaced = [...placedIds, block.id]
      setPlacedIds(nextPlaced)
      setMistakes(0)
      audioService.playSfx('match')
      audioService.speak(`Muito bem! O bloco ${block.sizeLabel} entrou na torre.`)
      setFeedback({
        status: 'correct',
        message: `Muito bem! O bloco ${block.sizeLabel} entrou na torre.`,
      })

      if (nextPlaced.length >= round.blocks.length) {
        setLocked(true)
        const allDone = roundIndex + 1 >= rounds.length
        setFeedback({ status: 'correct', message: 'Torre pronta! Ficou linda!' })
        audioService.playSfx('success')
        audioService.speak('Muito bem! A torre ficou pronta!')
        awardStars(1)
        later(() => {
          if (allDone) {
            finishWorld('dedinhos', 3)
            setDone(true)
            return
          }
          setRoundIndex((current) => current + 1)
          setPlacedIds([])
          setFeedback(null)
          setLocked(false)
        }, 1600)
      }
      return
    }

    const nextMistakes = mistakes + 1
    setMistakes(nextMistakes)
    audioService.playSfx('wrong')
    if (nextMistakes >= 2) {
      setFeedback({ status: 'hint', message: `Olha o bloco brilhante: é o ${next.sizeLabel}!` })
      audioService.speak(`Olha o bloco brilhante: é o ${next.sizeLabel}!`)
    } else {
      setFeedback({ status: 'retry', message: 'Esse bloco é menor. Procure o maior bloco!' })
      audioService.speak('Esse bloco é menor. Procure o maior bloco.')
    }
    later(
      () =>
        setFeedback((current) =>
          current?.status === 'retry' || current?.status === 'hint' ? null : current,
        ),
      2200,
    )
  }

  const replay = () => {
    setRoundIndex(0)
    setPlacedIds([])
    setFeedback(null)
    setMistakes(0)
    setLocked(false)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game">
        <div className="round-topline">
          <ProgressDots
            total={rounds.length}
            current={roundIndex + (complete ? 1 : 0)}
            label="Torres de blocos"
          />
          <span className="round-count">
            {roundIndex + 1} de {rounds.length}
          </span>
        </div>

        <PromptBubble
          guide="🪵"
          text={complete ? 'Torre pronta!' : 'Toque no maior bloco para empilhar.'}
          caption="Empilhe do maior para o menor."
          onRepeat={repeat}
        />

        <div className="skill-panel fine-blocks-card" style={{ '--skill-accent': '#6f9f3d' }}>
          <span className="skill-tag">Empilhe os blocos</span>
          <div className="fine-tower" aria-label={`Torre com ${placedIds.length} de ${round.blocks.length} blocos`}>
            {placedIds.map((id) => {
              const block = blockById[id]
              return (
                <span
                  key={id}
                  className="fine-tower__block"
                  style={{
                    '--block-color': block.color,
                    '--block-dark': block.dark,
                    width: `${block.width}%`,
                    height: `${block.height}px`,
                  }}
                />
              )
            })}
            {placedIds.length === 0 ? (
              <span className="fine-tower__empty">Toque no maior bloco</span>
            ) : null}
          </div>
          <span className="fine-blocks-card__base" aria-hidden="true" />
        </div>

        <div className="fine-blocks-options" aria-label="Blocos de tamanhos diferentes">
          {round.options.map((block) => {
            const used = placedIds.includes(block.id)
            const isHint = mistakes >= 2 && next?.id === block.id
            return (
              <button
                key={block.id}
                type="button"
                className={`fine-block-option ${used ? 'is-used' : ''} ${isHint ? 'is-hint' : ''}`.trim()}
                onClick={() => chooseBlock(block)}
                disabled={used || locked || done}
                aria-label={used ? `Bloco ${block.sizeLabel}, já usado` : `Bloco ${block.sizeLabel}`}
              >
                <span className="fine-block-option__stage" aria-hidden="true">
                  <span
                    className="fine-block-shape"
                    style={{
                      '--block-color': block.color,
                      '--block-dark': block.dark,
                      width: `${block.width}%`,
                      height: `${block.height * 0.7}px`,
                    }}
                  />
                </span>
                <span className="fine-block-option__label">{block.sizeLabel}</span>
                {used ? (
                  <span className="fine-block-option__check" aria-hidden="true">
                    <Check size={16} strokeWidth={3} />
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
        emoji="🪵"
        title="Torre no alto!"
        message="Você empilhou os blocos do maior para o menor. Que mãos caprichosas!"
        stars={3}
        seed={117}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Escolher outra brincadeira"
      />
    </>
  )
}

export default function FineMotor() {
  const world = getWorld('dedinhos')
  const [mode, setMode] = useState('menu')
  useStartWorld('dedinhos')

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
    <div className="game-page skill-page fine-page" style={{ '--world-light': world?.light ?? '#fff3dc' }}>
      <TopBar
        title="Mundo dos Dedinhos"
        emoji="🤏"
        backTo="/mundos"
        onBack={mode === 'menu' ? undefined : backToMenu}
      />
      <div className="game-content">
        {mode === 'menu' ? (
          <WorldMenu
            worldId="dedinhos"
            intro="Mundo dos dedinhos! Escolha uma brincadeira: pregadores, encaixe o Lego ou empilhe os blocos."
            bubbleText="Vamos exercitar os dedinhos?"
            bubbleCaption="Apertar, encaixar e empilhar deixa as mãos fortes."
            items={FINE_MOTOR_MODES}
            onChoose={chooseMode}
            note="Em casa também dá para brincar com pregadores de roupa, peças de Lego e blocos de madeira de verdade."
          />
        ) : null}
        {mode === 'pegs' ? <PegGame onExit={backToMenu} /> : null}
        {mode === 'lego' ? <LegoGame onExit={backToMenu} /> : null}
        {mode === 'blocks' ? <BlocksGame onExit={backToMenu} /> : null}
      </div>
    </div>
  )
}
