/**
 * Dicas de controle exibidas quando um gamepad está conectado.
 * Simples, grandes e legíveis à distância (TV/lean-back).
 */
export default function ControllerHints({ isNavigating = false, visible = true }) {
  if (!visible) return null

  return (
    <div
      className={`controller-hints ${isNavigating ? 'is-active' : ''}`.trim()}
      role="status"
      aria-label="Dicas de controle: A seleciona, B volta, direcional move o foco"
    >
      <span className="controller-hint">
        <span className="controller-hint__key">A</span>
        Selecionar
      </span>
      <span className="controller-hint">
        <span className="controller-hint__key">B</span>
        Voltar
      </span>
      <span className="controller-hint">
        <span className="controller-hint__dpad" aria-hidden="true">
          ↑↓←→
        </span>
        Mover
      </span>
    </div>
  )
}
