export default function ShapeGlyph({ shapeId, variant = 'filled', color, className = '', style }) {
  const fill = variant === 'filled' ? color : 'transparent'
  const stroke = variant === 'hole' ? 'rgba(64, 50, 92, 0.55)' : 'rgba(255, 255, 255, 0.65)'
  const strokeWidth = variant === 'hole' ? 4 : 3
  const common = {
    fill,
    stroke,
    strokeWidth,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
    vectorEffect: 'non-scaling-stroke',
  }

  return (
    <svg
      className={`shape-glyph ${className}`.trim()}
      viewBox="0 0 100 100"
      role="presentation"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      {variant === 'hole' ? (
        <defs>
          <pattern id={`hatch-${shapeId}`} patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(64, 50, 92, 0.14)" strokeWidth="6" />
          </pattern>
        </defs>
      ) : null}

      {shapeId === 'circulo' ? <circle cx="50" cy="50" r="40" {...common} /> : null}
      {shapeId === 'quadrado' ? <rect x="12" y="12" width="76" height="76" rx="10" {...common} /> : null}
      {shapeId === 'retangulo' ? <rect x="6" y="25" width="88" height="50" rx="9" {...common} /> : null}
      {shapeId === 'triangulo' ? <path d="M50 9 L92 88 L8 88 Z" {...common} /> : null}
      {shapeId === 'estrela' ? (
        <path
          d="M50 8 L61.8 35.2 L91.5 38.1 L68.9 58.1 L75.7 87.4 L50 72.1 L24.3 87.4 L31.1 58.1 L8.5 38.1 L38.2 35.2 Z"
          {...common}
        />
      ) : null}
      {shapeId === 'coracao' ? (
        <path
          d="M50 88 C24 69 8 54 8 35 C8 20 19 10 32 10 C40 10 47 14 50 20 C53 14 60 10 68 10 C81 10 92 20 92 35 C92 54 76 69 50 88 Z"
          {...common}
        />
      ) : null}

      {variant === 'hole' ? (
        <text x="50" y="56" textAnchor="middle" fontSize="22" fill="rgba(64, 50, 92, 0.35)" fontWeight="700">
          ?
        </text>
      ) : null}
    </svg>
  )
}
