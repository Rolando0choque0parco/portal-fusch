import { defaultMembers } from '../../data/members';
import { defaultActivities } from '../../data/activities';
import { useLocation } from 'react-router-dom';
import { isBoardPublication, sortActivities, usePortalContent } from '../../services/portalContent';
import { useEffect, useState } from 'react';
import './Members.css';

function Members() {
  const { items: publications } = usePortalContent('activities', defaultActivities);
  const boardPhotos = sortActivities(publications.filter(isBoardPublication));
  const { hash } = useLocation();
  useEffect(() => {
    if (hash.startsWith('#directiva-') && publications.some(item => '#directiva-' + item.id === hash && isBoardPublication(item))) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
    }
  }, [hash, publications]);
  const { items: membersData } = usePortalContent('members', defaultMembers);
  const [filter, setFilter] = useState<'todos' | 'presidencia' | 'secretaria'>('todos');

  const filteredMembers = filter === 'todos' 
    ? membersData 
    : membersData.filter(m => m.category === filter);

  return (
    <div className="members-page-wrapper">
      {/* Encabezado Institucional */}
      <header className="members-hero-header">
        <h1 className="members-main-title">Junta Directiva FUSCH</h1>
        <p className="members-subtitle">
          Líderes elegidos democráticamente para representar, defender los derechos y promover el bienestar de toda la comunidad estudiantil de la Tricentenaria UNSCH.
        </p>

      </header>

      {boardPhotos.length > 0 && (
        <section className="board-gallery" aria-label="Fotos de la junta directiva">
          {boardPhotos.map(item => (
            <article key={item.id} id={'directiva-' + item.id}>
              <a className="board-image-link" href={item.folder + item.images[0]} target="_blank" rel="noreferrer" aria-label={'Abrir foto completa: ' + item.title}>
                <img className="board-cover" src={item.folder + item.images[0]} alt={item.title} loading="lazy" />
              </a>
              <div className="board-caption">
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                {item.videoUrl && <a className="post-video-link" href={item.videoUrl} target="_blank" rel="noreferrer">Ver video</a>}
                {item.images.length > 1 && <details><summary>Ver más fotos</summary><div className="board-more-photos">
                  {item.images.slice(1).map((photo, index) => <a key={photo + index} href={item.folder + photo} target="_blank" rel="noreferrer"><img src={item.folder + photo} alt={item.title + ', foto ' + (index + 2)} loading="lazy" /></a>)}
                </div></details>}
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Filtro interactivo sutil */}
      <div className="members-filter-bar">
        <button
          type="button"
          className={`members-filter-btn ${filter === 'todos' ? 'active' : ''}`}
          onClick={() => setFilter('todos')}
        >
          Todos ({membersData.length})
        </button>
        <button
          type="button"
          className={`members-filter-btn ${filter === 'presidencia' ? 'active' : ''}`}
          onClick={() => setFilter('presidencia')}
        >
          Presidencia
        </button>
        <button
          type="button"
          className={`members-filter-btn ${filter === 'secretaria' ? 'active' : ''}`}
          onClick={() => setFilter('secretaria')}
        >
          Secretarías
        </button>
      </div>

      {/* Grid de Tarjetas Estilo "Perfil Ejecutivo" */}
      <div className="members-executive-grid">
        {filteredMembers.map((member) => (
          <article 
            key={member.id}
            className={`executive-member-card ${member.category === 'presidencia' ? 'presidency-card' : ''}`}
          >
            {/* Foto con Marco Dinámico Rojo Brillante */}
            <div className="executive-photo-frame">
              <img 
                src={member.photo} 
                alt={member.name} 
                className="executive-photo" 
                loading="lazy"
              />
              <div className="photo-glowing-ring" />
              {member.tag && (
                <span className="executive-priority-badge">{member.tag}</span>
              )}
            </div>

            {/* Contenido y Compromiso de Gestión */}
            <div className="executive-info-body">
              <span className="executive-role-pill">{member.role}</span>
              <h3 className="executive-name">{member.name}</h3>

              {/* Bloque: Compromiso de Gestión */}
              <div className="executive-commitment-box">
                <span className="commitment-label">Compromiso de gestión</span>
                <p className="commitment-quote">"{member.commitment}"</p>
              </div>
            </div>

            {/* Acento inferior institucional */}
            <div className="executive-card-bottom-accent" />
          </article>
        ))}
      </div>
    </div>
  );
}

export default Members;