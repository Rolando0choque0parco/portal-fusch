import { defaultMembers } from '../../data/members';
import { usePortalContent } from '../../services/portalContent';
import { useState } from 'react';
import './Members.css';

function Members() {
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
      </header>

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