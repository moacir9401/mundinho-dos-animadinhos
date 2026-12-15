export default function ProgressDots({ total, current, label = 'Etapas' }) {
  return (
    <div className="progress-dots" role="img" aria-label={`${label}: ${current} de ${total}`}>
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`progress-dots__dot ${index < current ? 'is-done' : ''} ${index === current ? 'is-current' : ''}`}
        >
          {index < current ? '★' : ''}
        </span>
      ))}
    </div>
  )
}
