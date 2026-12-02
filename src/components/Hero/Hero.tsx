import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Hero.css'

const gallery = [
  { image: '/images/reunion-gore/fusch.png', caption: 'Reunión con el Gobierno Regional' },
  { image: '/images/labor-social/8.png', caption: 'Labor social de la FUSCH' },
  { image: '/images/visita-comedor/1.png', caption: 'Visita al comedor universitario' },
  { image: '/images/mesa-dialogo/sa.png', caption: 'Mesa de diálogo universitario' },
]

export default function Hero() {
  const [selected, setSelected] = useState(0)
  const photo = gallery[selected]
  function move(offset: number) {
    setSelected(index => (index + offset + gallery.length) % gallery.length)
  }

  return (
    <section className="institutional-hero" aria-labelledby="institutional-title">
      <div className="institutional-intro">
        <p className="institutional-label">UNSCH · Ayacucho</p>
        <h1 id="institutional-title">Federación Universitaria San Cristóbal de Huamanga</h1>
        <p className="institutional-description">Representación estudiantil en la UNSCH. Conoce nuestras actividades, consulta documentos y comunícate con la Federación.</p>
        <div className="institutional-links">
          <Link to="/activities">Ver actividades</Link>
          <Link to="/documents">Consultar documentos</Link>
        </div>
      </div>
      <figure className="institutional-photo">
        <img src={photo.image} alt={photo.caption} fetchPriority={selected === 0 ? 'high' : 'auto'} />
        <figcaption>
          <span aria-live="polite">{photo.caption}</span>
          <div className="institutional-photo-controls">
            <button type="button" onClick={() => move(-1)} aria-label="Foto anterior">‹</button>
            <button type="button" onClick={() => move(1)} aria-label="Foto siguiente">›</button>
          </div>
        </figcaption>
      </figure>
    </section>
  )
}
