export default function FeedbackBanner({ status = 'idle', message }) {
  if (!message) return null
  const icon = status === 'correct' ? '🎉' : status === 'hint' ? '💡' : status === 'retry' ? '🌈' : '✨'
  return (
    <div className={`feedback-banner feedback-banner--${status}`} role="status" aria-live="polite">
      <span className="feedback-banner__icon" aria-hidden="true">
        {icon}
      </span>
      <span>{message}</span>
    </div>
  )
}
