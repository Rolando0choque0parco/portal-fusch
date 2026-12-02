import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { defaultActivities } from '../../data/activities'
import { activeSolidarity, usePortalContent, usePublicationClock } from '../../services/portalContent'
import './ApoyoModal.css'

export default function ApoyoModal() {
  const { pathname } = useLocation()
  const { items, ready, failed } = usePortalContent('activities', defaultActivities)
  const campaigns = activeSolidarity(items, usePublicationClock(items))
  const [selectedId, setSelectedId] = useState<number>()
  const [dismissed, setDismissed] = useState<string[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const campaign = campaigns.find(item => item.id === selectedId) ?? campaigns[0]
  const campaignKeys = campaigns.map(item => item.id + ':' + (item.publishedAt ?? item.publishedOn ?? item.date))
  const open = (ready || failed) && pathname !== '/admin' && campaignKeys.some(key => !dismissed.includes(key))

  useEffect(() => {
    const element = dialog.current
    if (!open || !element) return
    element.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = previous
    }
  }, [open])

  if (!open || !campaign) return null
  const close = () => {
    setSelectedId(undefined)
    setDismissed(previous => [...new Set([...previous, ...campaignKeys])])
  }

  return (
    <dialog className="solidarity-dialog" ref={dialog} aria-labelledby="solidarity-title" onCancel={event => {
      event.preventDefault()
      close()
    }}>
      <div className="solidarity-dialog-inner">
        <header>
          <div>
            <p>Ayudas solidarias</p>
            <h2 id="solidarity-title">{campaign.title}</h2>
          </div>
          <button className="solidarity-close" type="button" onClick={close}>Cerrar</button>
        </header>
        {campaigns.length > 1 && (
          <nav aria-label="Campañas vigentes">
            {campaigns.map(item => (
              <button type="button" key={item.id} aria-pressed={item.id === campaign.id} onClick={() => setSelectedId(item.id)}>
                {item.title}
              </button>
            ))}
          </nav>
        )}
        {campaign.images[0] && <img src={campaign.folder + campaign.images[0]} alt={'Afiche de la campaña: ' + campaign.title} />}
        <footer>
          <p>{campaign.description}</p>
          <Link to={'/comunicados?cat=ayuda&post=' + campaign.id} onClick={close}>Ver campaña</Link>
        </footer>
      </div>
    </dialog>
  )
}
