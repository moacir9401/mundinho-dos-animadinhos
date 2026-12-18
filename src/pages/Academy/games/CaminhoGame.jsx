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
import CharacterAvatar from '../../../components/characters/CharacterAvatar.jsx'
import { useIdleNudge } from '../useIdleNudge.js'
import { getPathLevel } from '../academyGames.js'

const VIEW_WIDTH = 600
const VIEW_HEIGHT = 360

function pointFromEvent(svg, event) {
  const rect = svg.getBoundingClientRect()
  if (!rect.width || !rect.height) return null
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  }
}

function near(point, waypoint, radius = 62) {
  if (!point || !waypoint) return false
  return Math.hypot(point.x - waypoint.x, point.y - waypoint.y) <= radius
}

function pointOnSegmentNear(from, to, waypoint, radius = 64) {
  if (!from || !to || !waypoint) return null
  if (near(to, waypoint, radius)) return to
  const distance = Math.hypot(to.x - from.x, to.y - from.y)
  const steps = Math.max(1, Math.ceil(distance / 12))
  for (let index = 1; index <= steps; index += 1) {
    const ratio = index / steps
    const point = {
      x: from.x + (to.x - from.x) * ratio,
      y: from.y + (to.y - from.y) * ratio,
    }
    if (near(point, waypoint, radius)) return point
  }
  return null
}

export default function CaminhoGame({ game, level, onExit, onReplayStart }) {
  const { awardStars, finishAcademy } = useApp()
  const { later } = useTimeouts()
  const character = CHARACTERS_BY_ID[game.characterId]
  const [path, setPath] = useState(() => getPathLevel(level))
  const [reached, setReached] = useState(1)
  const [dragging, setDragging] = useState(false)
  const [nudged, setNudged] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [locked, setLocked] = useState(false)
  const [done, setDone] = useState(false)
  const svgRef = useRef(null)
  const lastPointRef = useRef(null)

  const waypoints = path.waypoints
  const segments = Math.max(1, waypoints.length - 1)
  const nextTarget = reached < waypoints.length ? waypoints[reached] : null
  const currentPoint = waypoints[Math.max(0, Math.min(waypoints.length - 1, reached - 1))]
  const dinoPoint = currentPoint
  const complete = reached >= waypoints.length

  useNarration(path.speech, { delay: 480, enabled: !done && reached === 1 })

  useIdleNudge(
    () => {
      if (locked || done || complete) return
      setNudged(true)
      audioService.speak(path.speech)
    },
    { enabled: !done && !locked && !complete },
  )

  const repeat = () => audioService.speak(path.speech)

  const advance = () => {
    if (locked || done) return
    const nextReached = reached + 1
    setReached(nextReached)
    setNudged(false)

    if (nextReached >= waypoints.length) {
      setLocked(true)
      setFeedback({ status: 'correct', message: 'Você chegou em casa! Muito bem!' })
      audioService.playSfx('success')
      audioService.speak('Muito bem! O Dino chegou em casa!')
      awardStars(1)
      later(() => {
        finishAcademy(game.id, level, 3)
        setDone(true)
      }, 1200)
      return
    }

    audioService.playSfx('match')
    setFeedback({ status: 'correct', message: 'Muito bem! Continue pelo caminho.' })
    later(() => setFeedback((current) => (current?.status === 'correct' ? null : current)), 1300)
  }

  const tryAdvance = (point) => {
    if (!point || !nextTarget) return false
    if (!near(point, nextTarget, 64)) return false
    advance()
    return true
  }

  const hintStart = () => {
    const message = 'Comece no ponto verde, onde está o Dino, e passe o dedo pelo caminho.'
    setFeedback({ status: 'hint', message })
    audioService.speak(message)
    later(
      () => setFeedback((current) => (current?.status === 'hint' ? null : current)),
      2200,
    )
  }

  const handlePointerDown = (event) => {
    if (locked || done || complete) return
    const point = pointFromEvent(event.currentTarget, event)
    if (!point) return
    if (!near(point, currentPoint, 76)) {
      hintStart()
      return
    }
    setDragging(true)
    setNudged(false)
    lastPointRef.current = point
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId)
    } catch {
      /* alguns navegadores recusam captura para ponteiros sintéticos */
    }
  }

  const handlePointerMove = (event) => {
    if (!dragging || locked || done || complete) return
    const point = pointFromEvent(event.currentTarget, event)
    if (!point) return
    const hit = pointOnSegmentNear(lastPointRef.current, point, nextTarget, 64)
    lastPointRef.current = point
    if (hit) tryAdvance(hit)
  }

  const handlePointerUp = (event) => {
    if (!dragging) return
    setDragging(false)
    lastPointRef.current = null
    if (locked || done || complete) return
    const point = pointFromEvent(event.currentTarget, event)
    if (point) tryAdvance(point)
  }

  const handlePointerCancel = () => {
    setDragging(false)
    lastPointRef.current = null
  }

  const replay = () => {
    onReplayStart?.()
    setPath(getPathLevel(level))
    setReached(1)
    setDragging(false)
    lastPointRef.current = null
    setNudged(false)
    setFeedback(null)
    setLocked(false)
    setDone(false)
  }

  return (
    <>
      <div className="game-stage skill-game academy-game" style={{ '--academy-accent': game.color }}>
        <div className="round-topline">
          <ProgressDots
            total={segments}
            current={Math.min(segments, reached - 1)}
            label="Caminho percorrido"
          />
          <span className="round-count">
            {Math.min(segments, reached - 1)} de {segments}
          </span>
        </div>

        <PromptBubble
          character={character}
          text={path.speech}
          caption="Comece no ponto verde e passe o dedo pelo caminho até a casa."
          onRepeat={repeat}
        />

        <div
          className={`academy-path ${dragging ? 'is-tracing' : ''}`.trim()}
          style={{ '--path-color': path.color }}
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            className="academy-path__svg"
            role="img"
            aria-label={`${path.title}. Passe o dedo do ponto verde até a casa.`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
          >
            <rect x="0" y="0" width={VIEW_WIDTH} height={VIEW_HEIGHT} rx="28" className="academy-path__sky" />
            <path d={path.d} className="academy-path__trail" />
            <path d={path.d} className="academy-path__trail-color" />
            <path d={path.d} className="academy-path__trail-dots" />

            {path.scenery.map((item, index) => (
              <text
                key={`${item.emoji}-${index}`}
                x={item.x}
                y={item.y}
                className="academy-path__scenery"
                textAnchor="middle"
              >
                {item.emoji}
              </text>
            ))}

            {waypoints.map((waypoint, index) => {
              const passed = index < reached
              return (
                <circle
                  key={`${waypoint.x}-${waypoint.y}`}
                  cx={waypoint.x}
                  cy={waypoint.y}
                  r={index === 0 ? 13 : passed ? 8 : 6}
                  className={`academy-path__dot ${passed ? 'is-passed' : ''} ${
                    index === 0 ? 'is-start' : ''
                  }`.trim()}
                />
              )
            })}

            {nextTarget ? (
              <>
                <circle
                  cx={nextTarget.x}
                  cy={nextTarget.y}
                  r={nudged ? 30 : 24}
                  className={`academy-path__target ${nudged ? 'is-strong' : ''}`.trim()}
                />
                <circle
                  cx={nextTarget.x}
                  cy={nextTarget.y}
                  r="10"
                  className="academy-path__target-core"
                />
              </>
            ) : null}
          </svg>

          <div
            className="academy-path__dino"
            style={{
              left: `${(dinoPoint.x / VIEW_WIDTH) * 100}%`,
              top: `${(dinoPoint.y / VIEW_HEIGHT) * 100}%`,
            }}
            aria-hidden="true"
          >
            <CharacterAvatar character={character} size="sm" decorative />
          </div>
        </div>

        <div className="feedback-slot">
          <FeedbackBanner status={feedback?.status} message={feedback?.message} />
        </div>
      </div>

      <Celebration
        open={done}
        emoji={game.celebration.emoji}
        title={game.celebration.title}
        message={game.celebration.message}
        stars={3}
        seed={game.title.length * 23}
        onReplay={replay}
        onExit={onExit}
        exitLabel="Voltar para os níveis"
      />
    </>
  )
}
