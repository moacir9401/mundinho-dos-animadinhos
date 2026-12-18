import { BODY_PARTS } from './corpoGame.js'

/**
 * Figura infantil em SVG com botões invisíveis por cima de cada parte do corpo.
 * Assim o toque, o mouse, o teclado e o controle funcionam como em qualquer botão.
 */
export default function BodyFigure({
  foundIds = [],
  hintId = null,
  wrongId = null,
  priorityId = null,
  disabled = false,
  onSelect,
}) {
  return (
    <div className="body-map" role="group" aria-label="Figura de uma criança para tocar nas partes do corpo">
      <svg viewBox="0 0 200 320" aria-hidden="true" focusable="false">
        <ellipse cx="100" cy="300" rx="58" ry="10" fill="rgba(64, 50, 92, 0.12)" />

        {/* pernas e pés */}
        <rect x="80" y="190" width="18" height="76" rx="9" fill="#4b6cb7" />
        <rect x="102" y="190" width="18" height="76" rx="9" fill="#4b6cb7" />
        <ellipse cx="87" cy="270" rx="17" ry="10" fill="#2f3e75" />
        <ellipse cx="113" cy="270" rx="17" ry="10" fill="#2f3e75" />
        <ellipse cx="87" cy="274" rx="17" ry="6" fill="#f4f6ff" />
        <ellipse cx="113" cy="274" rx="17" ry="6" fill="#f4f6ff" />

        {/* braços e mãos */}
        <path
          d="M72 108 Q50 134 40 164"
          stroke="#ff8c42"
          strokeWidth="20"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M128 108 Q150 134 160 164"
          stroke="#ff8c42"
          strokeWidth="20"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="38" cy="172" r="13" fill="#ffd8b5" />
        <circle cx="162" cy="172" r="13" fill="#ffd8b5" />

        {/* tronco */}
        <rect x="64" y="96" width="72" height="106" rx="24" fill="#ff8c42" />
        <path d="M92 96 Q100 108 108 96" fill="#ffd8b5" />
        <circle cx="100" cy="164" r="3.5" fill="#e0a070" />

        {/* cabeça */}
        <circle cx="60" cy="54" r="8" fill="#ffd8b5" />
        <circle cx="140" cy="54" r="8" fill="#ffd8b5" />
        <circle cx="100" cy="52" r="38" fill="#ffd8b5" />
        <path
          d="M61 48 Q63 8 100 8 Q137 8 139 48 Q122 28 100 30 Q78 28 61 48 Z"
          fill="#5b3a29"
        />
        <circle cx="87" cy="51" r="5" fill="#2c2240" />
        <circle cx="113" cy="51" r="5" fill="#2c2240" />
        <circle cx="88.6" cy="49.4" r="1.6" fill="#fff" />
        <circle cx="114.6" cy="49.4" r="1.6" fill="#fff" />
        <circle cx="100" cy="60" r="3.6" fill="#e59a72" />
        <path
          d="M88 70 Q100 81 112 70"
          stroke="#b23b4c"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="77" cy="64" r="5" fill="#ffb3c1" opacity="0.55" />
        <circle cx="123" cy="64" r="5" fill="#ffb3c1" opacity="0.55" />
      </svg>

      {BODY_PARTS.map((part) => {
        const found = foundIds.includes(part.id)
        const isHint = hintId === part.id
        const isWrong = wrongId === part.id
        return (
          <button
            key={part.id}
            type="button"
            className={`body-hotspot ${found ? 'is-found' : ''} ${isHint ? 'is-hint' : ''} ${isWrong ? 'is-wrong' : ''}`.trim()}
            style={{
              left: `${part.hotspot.left}%`,
              top: `${part.hotspot.top}%`,
              width: `${part.hotspot.width}%`,
              height: `${part.hotspot.height}%`,
              zIndex: priorityId === part.id ? 2 : undefined,
              '--part-color': part.color,
            }}
            onClick={() => onSelect?.(part)}
            disabled={disabled}
            aria-label={found ? `${part.label}, encontrado` : part.label}
            aria-pressed={found}
          />
        )
      })}
    </div>
  )
}
