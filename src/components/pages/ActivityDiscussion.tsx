import { useEffect, useState, type FormEvent } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, where, type Timestamp } from 'firebase/firestore'
import { db } from '../../firebase/firebaseConfig'
import { useReaction, visitor } from '../../services/reactions'

type Comment = {
  id: string
  activityId: string
  name: string
  message: string
  createdAt?: Timestamp
}

function useComments(activityId?: number, approved = false) {
  const [comments, setComments] = useState<Comment[]>([])
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const source = collection(db, 'activityComments')
    const filter = activityId === undefined
      ? query(source, where('approved', '==', approved))
      : query(source, where('activityId', '==', String(activityId)), where('approved', '==', true))
    return onSnapshot(filter, snapshot => {
      setFailed(false)
      setComments(snapshot.docs.map(record => ({ ...record.data(), id: record.id }) as Comment)
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)))
    }, () => setFailed(true))
  }, [activityId, approved])
  return { comments, failed }
}

function Comments({ activityId, feedPath }: { activityId: number; feedPath: string }) {
  const { comments, failed } = useComments(activityId)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = String(fields.get('name') ?? '').trim()
    const message = String(fields.get('message') ?? '').trim()
    if (!name || !message || busy) return
    setBusy(true)
    setStatus('')
    try {
      await visitor()
      await addDoc(collection(db, 'activityComments'), {
        activityId: String(activityId), name, message,
        approved: false, createdAt: serverTimestamp(),
      })
      form.reset()
      setStatus('Comentario enviado. Se mostrará cuando lo apruebe la FUSCH.')
    } catch {
      setStatus('No se pudo enviar el comentario. Intenta nuevamente.')
    } finally {
      setBusy(false)
    }
  }

  async function share(id: string) {
    const url = new URL(feedPath, window.location.origin)
    url.searchParams.set('post', String(activityId))
    url.searchParams.set('comment', id)
    try {
      await navigator.clipboard.writeText(url.href)
      setStatus('Enlace del comentario copiado.')
    } catch {
      setStatus(url.href)
    }
  }

  const selected = new URLSearchParams(window.location.search).get('comment')
  return (
    <section className="activity-comments" aria-label="Comentarios">
      <h3>Comentarios</h3>
      {failed ? <p>No pudimos cargar los comentarios.</p> : !comments.length && <p>Aún no hay comentarios publicados.</p>}
      <ul>
        {comments.map(comment => (
          <li key={comment.id} className={selected === comment.id ? 'selected-comment' : undefined}>
            <strong>{comment.name}</strong>
            <p>{comment.message}</p>
            <button type="button" onClick={() => void share(comment.id)}>Compartir comentario</button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit}>
        <label>Nombre<input name="name" required maxLength={60} /></label>
        <label>Comentario<textarea name="message" required maxLength={600} rows={3} /></label>
        <button type="submit" disabled={busy}>{busy ? 'Enviando…' : 'Enviar comentario'}</button>
      </form>
      {status && <p role="status">{status}</p>}
    </section>
  )
}

export function ActivityReaction({ activityId }: { activityId: number }) {
  const { count, liked, busy, error, toggle } = useReaction('activity-' + activityId)
  return (
    <div className="activity-reaction">
      <button type="button" className="social-action-btn" aria-pressed={liked} disabled={busy} onClick={() => void toggle()}>
        <span aria-hidden="true">{liked ? '♥' : '♡'}</span> Me gusta {count !== undefined && <strong>{count}</strong>}
      </button>
      {error && <small role="status">{error}</small>}
    </div>
  )
}

export function ActivityComments({ activityId, open, feedPath }: { activityId: number; open: boolean; feedPath: string }) {
  return open ? <Comments activityId={activityId} feedPath={feedPath} /> : null
}

export function CommentModeration({ activities }: { activities: { id: number; title: string }[] }) {
  const [published, setPublished] = useState(false)
  const { comments, failed } = useComments(undefined, published)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState<string>()

  async function moderate(id: string, approve: boolean) {
    if (!approve && !confirm('¿Eliminar este comentario?')) return
    setBusy(id)
    setStatus('')
    try {
      const entry = doc(db, 'activityComments', id)
      if (approve) await updateDoc(entry, { approved: true })
      else await deleteDoc(entry)
      setStatus(approve ? 'Comentario publicado.' : 'Comentario descartado.')
    } catch {
      setStatus('No se pudo guardar la decisión.')
    } finally {
      setBusy(undefined)
    }
  }

  return (
    <section className="activity-comments">
      <h3>Moderación de comentarios</h3>
      <div className="content-actions">
        <button type="button" aria-pressed={!published} disabled={!!busy} onClick={() => setPublished(false)}>Pendientes</button>
        <button type="button" aria-pressed={published} disabled={!!busy} onClick={() => setPublished(true)}>Publicados</button>
      </div>
      {failed ? <p>No se pudo abrir la cola de moderación.</p> : !comments.length && <p>{published ? 'No hay comentarios publicados.' : 'No hay comentarios pendientes.'}</p>}
      {status && <p role="status">{status}</p>}
      <ul>{comments.map(comment => {
        const activity = activities.find(item => String(item.id) === comment.activityId)
        return (
          <li key={comment.id}>
            <small>{activity?.title ?? 'Actividad retirada'}</small>
            <p><strong>{comment.name}</strong></p>
            <p>{comment.message}</p>
            <div className="content-actions">
              {!published && <button type="button" disabled={!!busy || !activity} onClick={() => void moderate(comment.id, true)}>Aprobar</button>}
              <button type="button" disabled={!!busy} onClick={() => void moderate(comment.id, false)}>{published ? 'Eliminar' : 'Descartar'}</button>
            </div>
          </li>
        )
      })}</ul>
    </section>
  )
}
