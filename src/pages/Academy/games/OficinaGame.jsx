import { useRef, useState } from 'react'
import { useApp } from '../../../app/AppProvider.jsx'
import { CHARACTERS_BY_ID } from '../../../data/characters.js'
import { useNarration } from '../../../hooks/useNarration.js'
import { useTimeouts } from '../../../hooks/useTimeouts.js'
import { audioService } from '../../../services/audio/audioService.js'
import PromptBubble from '../../../components/common/PromptBubble.jsx'
import ProgressDots from '../../../components/common/ProgressDots.jsx'
import FeedbackBanner from '../../../components/games/FeedbackBanner.jsx'
import Celebration from '../../../components/animations/Celebration.jsx'
import { useIdleNudge } from '../useIdleNudge.js'
import {
  buildWorkshopRound,
  canPlaceWorkshopBlock,
  isWorkshopComplete,
  nextWorkshopBlock,
} from '../academyGames.js'

export default function OficinaGame({ game, level, onExit, onReplayStart }) {
  const { awardStars, finishAcademy } = useApp()
  const { later } = useTimeouts()
  const character = CHARACTERS_BY_ID[game.characterId]
  const [round, setRound] = useState(() => buildWorkshopRound(level))
  const [placedIds, setPlacedIds] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [drag, setDrag] = useState(null)
  const [hot, setHot] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const [nudged, setNudged] = useState(false)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)
  const towerRef = useRef(null)
  const dragRef = useRef(null)

  const byId = Object.fromEntries(round.blocks.map((block) => [block.id, block]))
  const nextBlock = nextWorkshopBlock(round, placedIds)
  const complete = isWorkshopComplete(round, placedIds)

  useNarration(round.speech, {
    delay: 480,
    enabled: !done && placedIds.length === 0 && Boolean(round),
  })

  useIdleNudge(
    () => {
      if (locked || done || complete) return
      setNudged(true)
      audioService.speak(round.speech)
    },
    { enabled: !done && !locked && !complete },
  )

  const repeat = () => {
    audioService.speak(round.speech)
  }

  const attemptPlace = (blockId) => {
    if (!blockId || locked || done || placedIds.includes(blockId)) return
    const block = byId[blockId]
    if (!block) return
    setSelectedId(null)
    setNudged(false)

    if (!canPlaceWorkshopBlock(round, placedIds, blockId)) {
      const nextMistakes = mistakes + 1
      setMistakes(nextMistakes)
      audioService.playSfx('wrong')
      if (nextMistakes >= 2 && nextBlock) {
        const message = `Olha a torre: agora é o bloco ${nextBlock.label}.`
        setFeedback({ status: 'hint', message })
        audioService.speak(message)
      } else if (nextBlock) {
        const message = `Calma! Agora é o bloco ${nextBlock.label}.`
        setFeedback({ status: 'retry', message })
        audioService.speak(message)
      }
      later(
        () => setFeedback((current) => (current?.status === 'retry' ? null : current)),
        2200,
      )
      return
    }

    const nextPlaced = [...placedIds, blockId]
    setPlacedIds(nextPlaced)
    setMistakes(0)
    audioService.playSfx('match')
    const message = `Muito bem! O bloco ${block.label} entrou na torre.`
    setFeedback({ status: 'correct', message })
    audioService.speak(message)

    if (isWorkshopComplete(round, nextPlaced)) {
      setLocked(true)
      setFeedback({ status: 'correct', message: 'Torre pronta! Ficou linda!' })
      audioService.playSfx('success')
      audioService.speak('Muito bem! A torre ficou pronta!')
      awardStars(1)
      later(() => {
        finishAcademy(game.id, level, 3)
        setDone(true)
      }, 1500)
      return
    }
    later(() => setFeedback((current) => (current?.status === 'correct' ? null : current)), 1400)
  }

  const selectBlock = (block) => {
    if (locked || done || placedIds.includes(block.id)) return
    setNudged(false)
    setSelectedId(block.id)
    audioService.playSfx('tap')
    audioService.speak(`Bloco ${block.label} escolhido. Agora toque na torre.`)
  }

  const startDrag = (event, block) => {
    if (locked || done || placedIds.includes(block.id)) return
    event.preventDefault()
    setNudged(false)
    const current = {
      id: block.id,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    }
    dragRef.current = current
    setDrag(current)
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId)
    } catch {
      /* alguns navegadores recusam captura para ponteiros sintéticos */
    }
  }

  const moveDrag = (event) => {
    const current = dragRef.current
    if (!current) return
    const moved =
      current.moved || Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 8
    const next = { ...current, x: event.clientX, y: event.clientY, moved }
    dragRef.current = next
    setDrag(next)
    if (towerRef.current) {
      const rect = towerRef.current.getBoundingClientRect()
      setHot(
        moved &&
          event.clientX >= rect.left - 26 &&
          event.clientX <= rect.right + 26 &&
          event.clientY >= rect.top - 26 &&
          event.clientY <= rect.bottom + 26,
      )
    }
  }

  const endDrag = (event) => {
    const current = dragRef.current
    dragRef.current = null
    setDrag(null)
    setHot(false)
    if (!current) return
    if (current.moved) {
      const rect = towerRef.current?.getBoundingClientRect()
      const inside =
        rect &&
        event.clientX >= rect.left - 30 &&
        event.clientX <= rect.right + 30 &&
        event.clientY >= rect.top - 30 &&
        event.clientY <= rect.bottom + 30
      if (inside) attemptPlace(current.id)
      return
    }
    const block = byId[current.id]
    if (block) selectBlock(block)
  }

  const placeSelected = () => {
    if (locked || done) return
    if (selectedId) {
      attemptPlace(selectedId)
      return
    }
    audioService.speak('Escolha um bloco e leve até a torre.')
  }

  const replay = () => {
    onReplayStart?.()
    setRound(buildWorkshopRound(level))
    setPlacedIds([])
    setSelectedId(null)
    setDrag(null)
    dragRef.current = null
    setHot(false)
    setFeedback(null)
    setMistakes(0)
    setNudged(false)
    setLocked(false)
    setDone(false)
  }

  const hintId = mistakes >= 2 || nudged ? nextBlock?.id : null
  const draggingBlock = drag ? byId[drag.id] : null
  const stack = round.free
    ? placedIds.map((id) => ({ block: byId[id], placed: true, key: id }))
    : (round.sequence ?? []).map((id, index) => ({
        block: byId[id],
        placed: index < placedIds.length,
        key: id,
      }))

  return (
    <>
      <div className="game-stage skill-game academy-game" style={{ '--academy-accent': game.color }}>
        <div className="round-topline">
          <ProgressDots
            total={round.blocks.length}
            current={placedIds.length}
            label="Blocos na torre"
          />
          <span className="round-count">
            {placedIds.length} de {round.blocks.length}
          </span>
        </div>

        <PromptBubble
          character={character}
          text={round.speech}
          caption="Arraste o bloco até a torre ou toque no bloco e depois na torre."
          onRepeat={repeat}
        />

        <div className="academy-workshop">
          <button
            type="button"
            ref={towerRef}
            className={`academy-tower ${hot ? 'is-hot' : ''} ${selectedId ? 'is-ready' : ''}`.trim()}
            style={{ '--skill-accent': round.color ?? game.color }}
            onClick={placeSelected}
            aria-label="Torre da Oficina. Toque para colocar o bloco escolhido."
          >
            <span className="skill-tag">Torre dos Animadinhos</span>
            <span className="academy-tower__stack" aria-hidden="true">
              {stack.map(({ block, placed, key }) => (
                <span
                  key={key}
                  className={`academy-tower__block ${placed ? 'is-placed' : 'is-ghost'} ${
                    !placed && key === nextBlock?.id && hintId ? 'is-hint' : ''
                  }`.trim()}
                  style={{
                    '--block-color': block.color,
                    '--block-dark': block.dark,
                    width: `${block.width}%`,
                  }}
                />
              ))}
              {round.free
                ? Array.from({ length: round.blocks.length - placedIds.length }, (_, index) => (
                    <span
                      key={`empty-${index}`}
                      className={`academy-tower__block is-ghost ${index === 0 && hintId ? 'is-hint' : ''}`.trim()}
                    />
                  ))
                : null}
            </span>
            <span className="academy-tower__base" aria-hidden="true" />
            {selectedId ? (
              <span className="academy-tower__tip">Toque aqui para colocar!</span>
            ) : null}
          </button>

          <div className="academy-blocks" aria-label="Blocos para arrastar">
            {round.blocks.map((block) => {
              const used = placedIds.includes(block.id)
              const isHint = hintId === block.id
              return (
                <button
                  key={block.id}
                  type="button"
                  className={`academy-block ${used ? 'is-used' : ''} ${
                    selectedId === block.id ? 'is-selected' : ''
                  } ${isHint ? 'is-hint' : ''} ${drag?.id === block.id ? 'is-dragging' : ''}`.trim()}
                  style={{ '--block-color': block.color, '--block-dark': block.dark }}
                  onPointerDown={(event) => startDrag(event, block)}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      selectBlock(block)
                    }
                  }}
                  disabled={used || locked || done}
                  aria-label={used ? `Bloco ${block.label}, já usado` : `Bloco ${block.label}`}
                >
                  <span className="academy-block__swatch" aria-hidden="true" />
                  <span className="academy-block__label">{block.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      {drag?.moved && draggingBlock ? (
        <span
          className="academy-drag-ghost"
          aria-hidden="true"
          style={{
            left: drag.x,
            top: drag.y,
            '--block-color': draggingBlock.color,
            '--block-dark': draggingBlock.dark,
          }}
        />
      ) : null}

      <Celebration
        open={done}
        emoji={game.celebration.emoji}
        title={game.celebration.title}
        message={game.celebration.message}
        stars={3}
        seed={game.title.length * 19}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Voltar para os níveis"
      />
    </>
  )
}
