import { useReaction } from '../../services/reactions'
import './LikeButton.css'

export default function LikeButton() {
  const { count, liked, busy, error, toggle } = useReaction('portal')
  return (
    <aside className="portal-reaction" aria-label="Reacciones al portal">
      {error && <p role="status">{error}</p>}
      <button type="button" aria-pressed={liked} disabled={busy} onClick={() => void toggle()}>
        <span aria-hidden="true">{liked ? '♥' : '♡'}</span>
        <span>Me gusta el portal</span>
        {count !== undefined && <strong>{count.toLocaleString('es-PE')}</strong>}
      </button>
    </aside>
  )
}
