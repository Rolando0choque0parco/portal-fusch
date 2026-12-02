import { useState, type FormEvent } from 'react'
import { defaultCareers, type CareerEntry, type SchoolDetail } from '../../data/careers'
import { contentId, hidePortalContent, mediaUrl, savePortalContent, usePortalContent } from '../../services/portalContent'

function CareerForm({ entry, close }: { entry: CareerEntry | null; close: (notice: string) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [details, setDetails] = useState(() => (entry?.schoolDetails ?? []).map((school, id) => ({ id, school })))
  const [detailId, setDetailId] = useState(details.length)

  function updateSchool(id: number, field: keyof SchoolDetail, value: string) {
    setDetails(previous => previous.map(detail => detail.id === id ? {
      ...detail,
      school: { ...detail.school, [field]: field === 'practiceCenters' ? value.split('\n') : value },
    } : detail))
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const value = (name: string) => String(fields.get(name) ?? '').trim()
    const schools = [...new Set(value('schools').split(/\r?\n/).map(name => name.trim()).filter(Boolean))]
    const image = value('image')
    const deanName = value('deanName')
    const deanPhoto = value('deanPhoto')
    if (!value('name') || schools.length === 0 || (image && !mediaUrl(image)) || (deanPhoto && !mediaUrl(deanPhoto))) {
      setError('Añade un nombre, al menos una escuela y enlaces válidos para las fotos.')
      return
    }
    const item: CareerEntry = {
      id: entry?.id ?? contentId(),
      name: value('name'), shortName: value('shortName') || value('name'),
      image, schools, history: value('history'), mission: value('mission'),
      foundationYear: value('foundationYear'), schedule: value('schedule'),
      timeline: entry?.timeline ?? [],
      schoolDetails: details.filter(({ school }) => school.name.trim()).map(({ school }) => ({
        ...school, name: school.name.trim(), practiceCenters: school.practiceCenters.map(center => center.trim()).filter(Boolean),
      })),
    }
    if (deanName) {
      item.authority = {
        name: deanName, photo: deanPhoto, title: value('deanTitle') || 'Decanatura',
        email: value('deanEmail'), degree: value('deanDegree'),
        bio: value('deanBio'), schedule: value('deanSchedule'),
      }
    }
    setBusy(true)
    setError('')
    try {
      await savePortalContent('careers', item)
      close('Facultad publicada.')
    } catch {
      setError('No se pudo guardar la facultad. Revisa los permisos de Firestore.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="content-form" onSubmit={save}>
      <fieldset disabled={busy}>
        <legend>{entry ? 'Editar facultad' : 'Nueva facultad'}</legend>
        <label>Nombre<input name="name" defaultValue={entry?.name} required maxLength={160} /></label>
        <label>Nombre corto<input name="shortName" defaultValue={entry?.shortName} maxLength={80} /></label>
        <label>Escuelas profesionales, una por línea<textarea name="schools" defaultValue={entry?.schools.join('\n')} required rows={5} maxLength={4000} /></label>
        <label>Historia<textarea name="history" defaultValue={entry?.history} rows={4} maxLength={8000} /></label>
        <label>Misión<textarea name="mission" defaultValue={entry?.mission} rows={3} maxLength={4000} /></label>
        <label>Fundación<input name="foundationYear" defaultValue={entry?.foundationYear} maxLength={120} /></label>
        <label>Horario<input name="schedule" defaultValue={entry?.schedule} maxLength={120} /></label>
        <label>Enlace de la imagen<input name="image" defaultValue={entry?.image} maxLength={1000} /></label>
        <details>
          <summary>Reseñas de escuelas</summary>
          {details.map(({ id, school }) => (
            <div className="career-school-fields" key={id}>
              <label>Nombre de la escuela<input value={school.name} onChange={event => updateSchool(id, 'name', event.target.value)} /></label>
              <label>Año de creación<input value={school.creationYear} onChange={event => updateSchool(id, 'creationYear', event.target.value)} /></label>
              <label>Dirección<input value={school.director} onChange={event => updateSchool(id, 'director', event.target.value)} /></label>
              <label>Duración<input value={school.duration} onChange={event => updateSchool(id, 'duration', event.target.value)} /></label>
              <label>Grado y título<input value={school.degree} onChange={event => updateSchool(id, 'degree', event.target.value)} /></label>
              <label>Contexto de creación<textarea value={school.creationContext} onChange={event => updateSchool(id, 'creationContext', event.target.value)} /></label>
              <label>Descripción<textarea value={school.description} onChange={event => updateSchool(id, 'description', event.target.value)} /></label>
              <label>Centros de práctica, uno por línea<textarea value={school.practiceCenters.join('\n')} onChange={event => updateSchool(id, 'practiceCenters', event.target.value)} /></label>
              <button type="button" onClick={() => setDetails(previous => previous.filter(detail => detail.id !== id))}>Quitar reseña</button>
            </div>
          ))}
          <button type="button" onClick={() => {
            setDetails(previous => [...previous, { id: detailId, school: {
              name: '', creationYear: '', creationContext: '', director: '', duration: '', degree: '', practiceCenters: [], description: '',
            } }])
            setDetailId(previous => previous + 1)
          }}>Añadir reseña</button>
        </details>
        <details>
          <summary>Datos de decanatura</summary>
          <label>Nombre<input name="deanName" defaultValue={entry?.authority?.name} maxLength={160} /></label>
          <label>Cargo<input name="deanTitle" defaultValue={entry?.authority?.title} maxLength={120} /></label>
          <label>Grado académico<input name="deanDegree" defaultValue={entry?.authority?.degree} maxLength={160} /></label>
          <label>Correo<input name="deanEmail" type="email" defaultValue={entry?.authority?.email} maxLength={160} /></label>
          <label>Horario de atención<input name="deanSchedule" defaultValue={entry?.authority?.schedule} maxLength={160} /></label>
          <label>Foto<input name="deanPhoto" defaultValue={entry?.authority?.photo} maxLength={1000} /></label>
          <label>Reseña<textarea name="deanBio" defaultValue={entry?.authority?.bio} rows={4} maxLength={4000} /></label>
        </details>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <div className="content-actions">
        <button className="content-primary" disabled={busy}>{busy ? 'Publicando…' : 'Publicar cambios'}</button>
        <button type="button" disabled={busy} onClick={() => close('')}>Cancelar</button>
      </div>
    </form>
  )
}

export default function CareerEditor() {
  const { items, ready, failed } = usePortalContent<CareerEntry>('careers', defaultCareers)
  const [editing, setEditing] = useState<CareerEntry | null | undefined>()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  async function retire(item: CareerEntry) {
    if (!confirm('¿Retirar «' + item.name + '» del directorio?')) return
    setBusy(true)
    try {
      await hidePortalContent('careers', item.id)
      setNotice('Facultad retirada del directorio.')
    } catch {
      setNotice('No se pudo retirar la facultad.')
    } finally {
      setBusy(false)
    }
  }

  if (failed) return <p role="alert">No se pudo abrir el directorio de facultades.</p>
  if (!ready) return <p role="status">Cargando facultades…</p>
  if (editing !== undefined) return <CareerForm entry={editing} close={message => { setEditing(undefined); setNotice(message) }} />
  return (
    <>
      <button className="content-primary" type="button" disabled={busy} onClick={() => setEditing(null)}>Nueva facultad</button>
      {notice && <p role="status">{notice}</p>}
      <ul className="content-list">
        {items.map(item => (
          <li key={item.id}>
            {item.image ? <img src={item.image} alt="" loading="lazy" /> : <span />}
            <div><strong>{item.name}</strong><small>{item.schools.join(' · ')}</small></div>
            <div className="content-actions">
              <button type="button" disabled={busy} onClick={() => setEditing(item)}>Editar</button>
              <button type="button" disabled={busy} onClick={() => void retire(item)}>Retirar</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
