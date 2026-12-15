import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Loader2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react'
import { formatBytes } from '../../services/audio/piper/constants.js'
import './PiperVoiceCard.css'

const STATUS_TEXT = {
  unknown: 'Verificando a voz neste aparelho…',
  missing: 'Ainda não foi baixada.',
  downloading: 'Baixando a voz Cadu…',
  downloaded: 'Pronta para usar neste aparelho.',
  loading: 'Preparando a voz para falar…',
  ready: 'Pronta neste aparelho.',
  error: '',
  unsupported: 'Este navegador não consegue rodar a voz neural.',
}

export default function PiperVoiceCard({ piper, selected, onUse, onTest, onRemove }) {
  const [confirmRemove, setConfirmRemove] = useState(false)
  const { status } = piper
  const percent = Math.round(Math.max(0, Math.min(1, piper.progress || 0)) * 100)
  const busy = status === 'downloading' || status === 'loading'

  const download = () => {
    piper.download().catch(() => {})
  }

  const remove = () => {
    setConfirmRemove(false)
    onRemove?.()
  }

  return (
    <div className={`piper-card is-${status}`}>
      <div className="piper-card__head">
        <span className="piper-card__icon" aria-hidden="true">
          <Sparkles size={22} strokeWidth={2.3} />
        </span>
        <div className="piper-card__intro">
          <h3>
            Cadu, a voz neural
            <span className="piper-card__tag">opcional</span>
          </h3>
          <p>Mais natural e gerada dentro do aparelho. O texto não sai daqui.</p>
        </div>
        {selected && !busy && ['downloaded', 'ready'].includes(status) ? (
          <span className="piper-card__in-use">
            <CheckCircle2 size={14} strokeWidth={2.8} aria-hidden="true" />
            Em uso
          </span>
        ) : null}
      </div>

      {status === 'unsupported' ? (
        <p className="piper-card__message">
          <AlertTriangle size={16} strokeWidth={2.4} aria-hidden="true" />
          {STATUS_TEXT.unsupported} A voz do aparelho continua disponível.
        </p>
      ) : null}

      {status === 'unknown' ? (
        <p className="piper-card__message" role="status">
          <Loader2 className="piper-card__spin" size={16} strokeWidth={2.4} aria-hidden="true" />
          {STATUS_TEXT.unknown}
        </p>
      ) : null}

      {status === 'missing' ? (
        <div className="piper-card__body">
          <p className="piper-card__message">
            <Download size={16} strokeWidth={2.4} aria-hidden="true" />
            {STATUS_TEXT.missing} São {formatBytes(piper.totalBytes, { approximate: true })},
            baixados uma única vez.
          </p>
          <div className="piper-card__actions">
            <button type="button" className="btn btn--blue btn--small" onClick={download}>
              <Download size={17} strokeWidth={2.6} aria-hidden="true" />
              Baixar voz
            </button>
          </div>
          <p className="piper-card__privacy">
            <ShieldCheck size={15} strokeWidth={2.4} aria-hidden="true" />
            Funciona offline depois do download. Sem enviar o texto para a internet.
          </p>
        </div>
      ) : null}

      {status === 'downloading' ? (
        <div className="piper-card__body">
          <div className="piper-card__progress-label" role="status">
            <span>
              <Loader2 className="piper-card__spin" size={15} strokeWidth={2.5} aria-hidden="true" />
              {STATUS_TEXT.downloading} {percent}%
            </span>
            <span>
              {formatBytes(piper.downloadedBytes, { approximate: true })} de{' '}
              {formatBytes(piper.totalBytes, { approximate: true })}
            </span>
          </div>
          <div
            className="piper-card__bar"
            role="progressbar"
            aria-label="Download da voz Cadu"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <span style={{ width: `${percent}%` }} />
          </div>
          <div className="piper-card__actions">
            <button
              type="button"
              className="btn btn--soft btn--small"
              onClick={() => piper.cancelDownload()}
            >
              <X size={17} strokeWidth={2.6} aria-hidden="true" />
              Cancelar download
            </button>
          </div>
          <p className="piper-card__privacy">
            Pode continuar nesta tela. Se a internet cair, é só tentar de novo.
          </p>
        </div>
      ) : null}

      {['downloaded', 'loading', 'ready'].includes(status) ? (
        <div className="piper-card__body">
          <p className="piper-card__message" role="status">
            {status === 'loading' ? (
              <Loader2 className="piper-card__spin" size={16} strokeWidth={2.5} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={16} strokeWidth={2.5} aria-hidden="true" />
            )}
            {STATUS_TEXT[status]}
          </p>
          <div className="piper-card__actions">
            {!selected ? (
              <button type="button" className="btn btn--blue btn--small" onClick={onUse}>
                <Sparkles size={17} strokeWidth={2.6} aria-hidden="true" />
                Usar esta voz
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--blue btn--small"
                onClick={onTest}
                disabled={status === 'loading'}
              >
                <Volume2 size={17} strokeWidth={2.6} aria-hidden="true" />
                Testar o Cadu
              </button>
            )}
            <button
              type="button"
              className="piper-card__remove"
              onClick={() => setConfirmRemove(true)}
            >
              <Trash2 size={15} strokeWidth={2.4} aria-hidden="true" />
              Remover
            </button>
          </div>
          <p className="piper-card__privacy">
            <ShieldCheck size={15} strokeWidth={2.4} aria-hidden="true" />
            A voz fica guardada só neste aparelho e pode ser removida a qualquer momento.
          </p>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="piper-card__body">
          <p className="piper-card__message is-error" role="alert">
            <AlertTriangle size={16} strokeWidth={2.4} aria-hidden="true" />
            {piper.error || 'Não foi possível preparar a voz Cadu.'}
          </p>
          <div className="piper-card__actions">
            <button
              type="button"
              className="btn btn--blue btn--small"
              onClick={() => piper.retry().catch(() => {})}
            >
              <Download size={17} strokeWidth={2.6} aria-hidden="true" />
              Tentar de novo
            </button>
            <button
              type="button"
              className="piper-card__remove"
              onClick={() => setConfirmRemove(true)}
            >
              <Trash2 size={15} strokeWidth={2.4} aria-hidden="true" />
              Remover
            </button>
          </div>
        </div>
      ) : null}

      {confirmRemove ? (
        <div className="piper-card__confirm" role="alertdialog" aria-label="Remover a voz Cadu">
          <p>Remover a voz Cadu deste aparelho? Ela pode ser baixada de novo depois.</p>
          <div className="piper-card__confirm-actions">
            <button type="button" className="btn piper-card__danger btn--small" onClick={remove}>
              Sim, remover
            </button>
            <button
              type="button"
              className="btn btn--soft btn--small"
              onClick={() => setConfirmRemove(false)}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
