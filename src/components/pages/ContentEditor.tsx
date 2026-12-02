import { Link } from 'react-router-dom'
import CareerEditor from './CareerEditor'
import { CommentModeration } from './ActivityDiscussion'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { defaultActivities, type ActivityItem } from '../../data/activities'
import { defaultMembers, type MemberItem } from '../../data/members'
import { maxPhotoBytes, photoTypes, uploadCloudinaryMedia } from '../../services/cloudinaryPhotos'
import {
  activityCategories, contentId, hidePortalContent, isBoardPublication, mediaUrl, publicationDay, publicationTime,
  savePortalContent, sortActivities, usePortalContent,
} from '../../services/portalContent'
import './ContentEditor.css'

const dateLabel = new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' })
const peruDay = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Lima' })
const publicationDestinations = [
  { label: 'Actividades', categories: ['gestion', 'social'] },
  { label: 'Comunicados', categories: ['ayuda', 'onomastico', 'especial'] },
  { label: 'Miembros', categories: ['directiva'] },
] as const

function ContentForm({
  section, entry, close,
}: {
  section: 'activities' | 'members'
  entry: ActivityItem | MemberItem | null
  close: (message: string) => void
}) {
  const activity = entry && 'images' in entry ? entry : null
  const member = entry && 'photo' in entry ? entry : null
  const isActivity = section === 'activities'
  const [photos, setPhotos] = useState(activity?.images.map(image => activity.folder + image) ?? (member ? [member.photo] : []))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [uploadProgress, setUploadProgress] = useState('')
  const [videoUrl, setVideoUrl] = useState(activity?.videoUrl ?? '')
  const [destination, setDestination] = useState<ActivityItem['category']>(() =>
    activity && isBoardPublication(activity) ? 'directiva' : activity?.category ?? 'gestion')
  const activeUpload = useRef<AbortController | null>(null)
  const photoLimit = isActivity ? Math.max(40, activity?.images.length ?? 0) : 1

  useEffect(() => () => activeUpload.current?.abort(), [])

  async function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    if (!files.length || activeUpload.current || pending) return
    if (photos.length + files.length > photoLimit) {
      setError(isActivity ? 'La galería admite hasta ' + photoLimit + ' fotos.' : 'Quita la foto actual antes de subir otra.')
      return
    }
    if (files.some(file => !photoTypes.split(',').includes(file.type) || !file.size || file.size > maxPhotoBytes)) {
      setError('Elige fotos JPG, PNG, WebP o AVIF de hasta 8 MB cada una.')
      return
    }

    const controller = new AbortController()
    activeUpload.current = controller
    setError('')
    try {
      for (const [index, file] of files.entries()) {
        setUploadProgress('Subiendo foto ' + (index + 1) + ' de ' + files.length + '…')
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(90000)])
        const url = await uploadCloudinaryMedia(file, signal)
        if (controller.signal.aborted) return
        setPhotos(previous => [...previous, url])
      }
    } catch (reason) {
      if (!controller.signal.aborted) {
        setError(reason instanceof Error && reason.name !== 'TimeoutError'
          ? reason.message
          : 'La carga tardó demasiado. Vuelve a seleccionar las fotos pendientes.')
      }
    } finally {
      activeUpload.current = null
      setUploadProgress('')
    }
  }

  async function addVideo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file || activeUpload.current || pending) return
    if (file.type !== 'video/mp4' || !file.size || file.size > 40 * 1024 * 1024) {
      setError('Elige un video MP4 de hasta 40 MB.')
      return
    }
    const controller = new AbortController()
    activeUpload.current = controller
    setError('')
    setUploadProgress('Subiendo video a Cloudinary…')
    try {
      const url = await uploadCloudinaryMedia(file, AbortSignal.any([controller.signal, AbortSignal.timeout(240000)]), 'video')
      if (!controller.signal.aborted) setVideoUrl(url)
    } catch (reason) {
      if (!controller.signal.aborted) {
        setError(reason instanceof Error && reason.name !== 'TimeoutError' ? reason.message : 'La carga del video tardó demasiado.')
      }
    } finally {
      activeUpload.current = null
      setUploadProgress('')
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (activeUpload.current || pending) return
    const form = new FormData(event.currentTarget)
    const value = (key: string) => String(form.get(key) ?? '').trim()
    const images = [...photos, ...value('photoUrls').split(/\r?\n/).map(url => url.trim()).filter(Boolean)]
    const videoUrl = value('videoUrl')
    const total = images.length

    if (!total || total > photoLimit ||
        images.some(url => !mediaUrl(url)) || (videoUrl && (!mediaUrl(videoUrl) || !videoUrl.toLowerCase().startsWith('https://')))) {
      setError(isActivity ? 'Añade fotos válidas y revisa el enlace del video.' : 'Añade un solo enlace HTTPS de imagen.')
      return
    }

    setPending(true)
    setError('')
    try {
      const id = entry?.id ?? contentId()
      if (isActivity) {
        const category = value('category') as ActivityItem['category']
        const publishedOn = value('publishedOn')
        const samePublication = activity && category === activity.category && publishedOn === publicationDay(activity)
        const publishedAt = samePublication ? publicationTime(activity)
          : publishedOn === peruDay.format(new Date()) ? Date.now() : Date.parse(publishedOn + 'T00:00:00-05:00')
        const item: ActivityItem = {
          id, category, ...activityCategories[category], title: value('title'),
          description: value('description'), publishedOn, publishedAt,
          date: samePublication ? activity.date : dateLabel.format(new Date(publishedOn + 'T00:00:00Z')),
          folder: '', images, videoUrl,
        }
        await savePortalContent('activities', item)
      } else {
        const item: MemberItem = {
          id, name: value('title'), role: value('role'), category: value('category') as MemberItem['category'],
          commitment: value('description'), photo: images[0], tag: value('tag'),
        }
        await savePortalContent('members', item)
      }
      close(isActivity ? 'Actividad publicada.' : 'Perfil publicado.')
    } catch (reason) {
      setError(reason instanceof Error && !('code' in reason) ? reason.message : 'No se pudo guardar. Revisa los permisos de Firebase y vuelve a intentarlo.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="content-form" onSubmit={submit}>
      <fieldset disabled={pending || !!uploadProgress}>
        <legend>{entry ? 'Editar' : 'Añadir'} {isActivity ? 'publicación' : 'miembro'}</legend>
        <label>{isActivity ? 'Título' : 'Nombre completo'}<input name="title" required maxLength={160} defaultValue={activity?.title ?? member?.name} /></label>
        {isActivity ? (
          <label>Fecha de publicación<input type="date" name="publishedOn" required defaultValue={activity ? publicationDay(activity) : peruDay.format(new Date())} /></label>
        ) : (
          <label>Cargo<input name="role" required maxLength={120} defaultValue={member?.role} /></label>
        )}
        {isActivity ? <>
          <label>¿Dónde se publica?
            <select name="category" value={destination} onChange={event => setDestination(event.target.value as ActivityItem['category'])}>
              {publicationDestinations.map(group => <optgroup key={group.label} label={group.label}>
                {group.categories.map(key => <option key={key} value={key}>{activityCategories[key].categoryLabel}</option>)}
              </optgroup>)}
            </select>
          </label>
          {destination === 'ayuda' && <p className="content-help">Se abre al entrar al portal y se retira automáticamente siete días después de la publicación.</p>}
        </> : <label>Categoría
          <select name="category" defaultValue={member?.category ?? 'secretaria'}>
            <option value="presidencia">Presidencia</option><option value="secretaria">Secretarías</option>
          </select>
        </label>}
        <label>{isActivity ? 'Descripción' : 'Compromiso de gestión'}<textarea name="description" required rows={4} maxLength={5000} defaultValue={activity?.description ?? member?.commitment} /></label>
        {photos.length > 0 && (
          <ul className="content-photo-list" aria-label={isActivity ? 'Galería actual' : 'Foto actual'}>
            {photos.map((photo, index) => (
              <li key={index + ':' + photo}>
                <img src={photo} alt={isActivity ? 'Foto ' + (index + 1) : 'Foto del miembro'} loading="lazy" />
                {isActivity && index === 0 && <small>Portada</small>}
                {isActivity && index > 0 && (
                  <button type="button" onClick={() => setPhotos([photo, ...photos.filter((_, i) => i !== index)])}>Usar de portada</button>
                )}
                <button type="button" onClick={() => setPhotos(photos.filter((_, i) => i !== index))}>Quitar foto</button>
              </li>
            ))}
          </ul>
        )}
        <label>{isActivity ? 'Subir fotos desde tu equipo' : 'Subir foto desde tu equipo'}
          <input type="file" accept={photoTypes} multiple={isActivity} onChange={addFiles} disabled={photos.length >= photoLimit} />
        </label>
        <label>{isActivity ? 'Enlaces HTTPS de fotos (opcional, uno por línea)' : 'Enlace HTTPS de la foto (opcional)'}
          <textarea name="photoUrls" rows={isActivity ? 3 : 1} />
        </label>
        <p className="content-help">Hasta 8 MB por archivo. {isActivity ? 'La primera foto será la portada.' : 'Para cambiar la foto, quita primero la actual.'}</p>
        {isActivity ? <>
          <label>Subir video MP4 desde tu equipo (opcional, hasta 40 MB)<input type="file" accept="video/mp4" onChange={addVideo} /></label>
          <label>Enlace HTTPS del video (opcional)<input name="videoUrl" type="url" value={videoUrl} onChange={event => setVideoUrl(event.target.value)} /></label>
        </> :
          <label>Distintivo (opcional)<input name="tag" maxLength={80} defaultValue={member?.tag} /></label>}
      </fieldset>
      {uploadProgress && <p role="status">{uploadProgress}</p>}
      {error && <p role="alert">{error}</p>}
      <div className="content-actions">
        <button className="content-primary" disabled={pending || !!uploadProgress}>{pending ? 'Publicando…' : 'Publicar cambios'}</button>
        {uploadProgress && <button type="button" onClick={() => activeUpload.current?.abort()}>Detener carga</button>}
        <button type="button" disabled={pending || !!uploadProgress} onClick={() => close('')}>Cancelar</button>
      </div>
    </form>
  )
}

function ContentSection({ section }: { section: 'activities' | 'members' }) {
  const { items, ready, failed } = usePortalContent<ActivityItem | MemberItem>(section, section === 'activities' ? defaultActivities : defaultMembers)
  const entries = section === 'activities' ? sortActivities(items as ActivityItem[]) : items
  const [editing, setEditing] = useState<ActivityItem | MemberItem | null | undefined>()
  const [notice, setNotice] = useState('')
  const [hiding, setHiding] = useState(false)
  const editable = ready && !failed && !hiding

  async function hide(entry: ActivityItem | MemberItem) {
    const name = 'title' in entry ? entry.title : entry.name
    if (!confirm('¿Retirar «' + name + '» de la página pública?')) return
    setHiding(true)
    try {
      await hidePortalContent(section, entry.id)
      setNotice('Entrada retirada de la página pública.')
    } catch {
      setNotice('No se pudo retirar la entrada. Revisa los permisos de Firebase.')
    } finally {
      setHiding(false)
    }
  }

  return (
    <>
      {failed ? <p role="alert">No se pudo conectar con el catálogo de Firebase.</p> : !ready && <p role="status">Cargando contenido…</p>}
      {notice && <p role="status">{notice}</p>}
      {editable && editing !== undefined ? <ContentForm section={section} entry={editing} close={message => { setEditing(undefined); setNotice(message) }} /> : (
        <>
          <button className="content-primary" type="button" disabled={!editable} onClick={() => { setNotice(''); setEditing(null) }}>
            {section === 'activities' ? 'Nueva publicación' : 'Nuevo miembro'}
          </button>
          {ready && !entries.length && <p>No hay entradas publicadas.</p>}
          <ul className="content-list">
            {entries.map(entry => {
              const activity = 'title' in entry ? entry : null
              const member = 'name' in entry ? entry : null
              return (
                <li key={entry.id}>
                  <img src={activity ? activity.folder + activity.images[0] : member?.photo} alt="" loading="lazy" />
                  <div><strong>{activity?.title ?? member?.name}</strong><small>{activity ? (isBoardPublication(activity) ? activityCategories.directiva.categoryLabel : activityCategories[activity.category].categoryLabel) + ' · ' + activity.date : member?.role}</small></div>
                  <div className="content-actions">
                    <button type="button" disabled={!editable} onClick={() => { setNotice(''); setEditing(entry) }}>Editar</button>
                    <button type="button" disabled={!editable} onClick={() => void hide(entry)}>Retirar</button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </>
  )
}

export default function ContentEditor() {
  const [section, setSection] = useState<'activities' | 'members' | 'careers' | 'comments'>('activities')
  const { items: activities } = usePortalContent('activities', defaultActivities)
  const tabs = [
    { id: 'activities', label: 'Publicaciones' },
    { id: 'members', label: 'Miembros' },
    { id: 'careers', label: 'Facultades y carreras' },
    { id: 'comments', label: 'Comentarios' },
  ] as const

  return (
    <section className="content-editor" aria-labelledby="content-heading">
      <h2 id="content-heading">Contenido del portal</h2>
      <div className="content-actions" aria-label="Secciones de gestión">
        {tabs.map(tab => (
          <button key={tab.id} type="button" aria-pressed={section === tab.id} onClick={() => setSection(tab.id)}>{tab.label}</button>
        ))}
        <Link to="/documents">Documentos</Link>
      </div>
      {section === 'careers' ? <CareerEditor /> : section === 'comments' ? <CommentModeration activities={activities} /> :
        <ContentSection key={section} section={section} />}
    </section>
  )
}
