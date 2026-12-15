import { useMemo } from 'react'

const EMOJIS = ['⭐', '✨', '🌟', '💛', '🎉', '🩷', '🫧', '🌈']

export default function Confetti({ count = 28, seed = 0 }) {
  const pieces = useMemo(() => {
    // Gera posições estáveis enquanto o componente está montado.
    let state = seed * 9301 + 49297
    const rand = () => {
      state = (state * 9301 + 49297) % 233280
      return state / 233280
    }
    return Array.from({ length: count }, (_, index) => ({
      id: index,
      left: rand() * 100,
      delay: rand() * 0.9,
      duration: 2.4 + rand() * 1.8,
      drift: rand() * 180 - 90,
      size: 0.8 + rand() * 0.8,
      emoji: EMOJIS[Math.floor(rand() * EMOJIS.length)],
    }))
  }, [count, seed])

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          className="confetti__piece"
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            '--drift': `${piece.drift}px`,
            fontSize: `${piece.size}rem`,
          }}
        >
          {piece.emoji}
        </span>
      ))}
    </div>
  )
}
