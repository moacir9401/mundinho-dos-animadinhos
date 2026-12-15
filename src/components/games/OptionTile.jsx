export default function OptionTile({
  children,
  label,
  onClick,
  disabled = false,
  status = 'idle',
  ariaLabel,
  className = '',
  style,
}) {
  return (
    <button
      type="button"
      className={`option-tile ${status !== 'idle' ? `is-${status}` : ''} ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel || label}
      style={style}
    >
      <span className="option-tile__content">{children}</span>
      {label ? <span className="option-tile__label">{label}</span> : null}
    </button>
  )
}
