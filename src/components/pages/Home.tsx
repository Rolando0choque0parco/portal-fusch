import { defaultActivities } from '../../data/activities';
import { isAnnouncement, isBoardPublication, sortActivities, usePortalContent } from '../../services/portalContent';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Stats from '../Stats/Stats';
import Hero from '../Hero/Hero';
import './Home.css';

function Home() {
  const { items } = usePortalContent('activities', defaultActivities);
  const recentActivities = sortActivities(items.filter(item => !isAnnouncement(item) && !isBoardPublication(item))).slice(0, 3);
  // Encuesta estudiantil interactiva con persistencia local
  const [selectedPoll, setSelectedPoll] = useState<string | null>(() => {
    return localStorage.getItem('fusch_poll_selected') || null;
  });

  const handleVote = (optionId: string) => {
    if (selectedPoll) return; // Ya votó
    setSelectedPoll(optionId);
    localStorage.setItem('fusch_poll_selected', optionId);

  };

  const pollOptions = [
    { id: 'comedor', text: 'Raciones y calidad del comedor universitario' },
    { id: 'transporte', text: 'Rutas y buses universitarios' },
    { id: 'infraestructura', text: 'Mantenimiento de pabellones, aulas y servicios higiénicos' },
    { id: 'conectividad', text: 'Wi-Fi y laboratorios de cómputo' }
  ];

  return (
    <div className="home-container">
      <Hero />

      {recentActivities.length > 0 && (
        <section className="home-showcase-section" aria-labelledby="recent-activities-heading">
          <div className="showcase-header">
            <h2 id="recent-activities-heading" className="section-main-heading">Últimas actividades</h2>
            <Link to="/activities" className="showcase-all-link">Ver todas las actividades</Link>
          </div>
          <div className="showcase-cards-grid">
            {recentActivities.map(activity => (
              <article className="showcase-card" key={activity.id}>
                <img className="showcase-img showcase-cover" src={activity.folder + activity.images[0]} alt="" loading="lazy" />
                <div className="showcase-card-overlay">
                  <span className="showcase-tag">{activity.date}</span>
                  <h3>{activity.title}</h3>
                  <Link to={'/activities?post=' + activity.id} className="showcase-card-link">Ver publicación</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="editorial-access" aria-label="Servicios y participación">
        <h2>Información y servicios</h2>
        <div className="editorial-access-grid">
          <Link to="/members"><strong>Junta directiva</strong><span>Conoce a tus representantes.</span></Link>
          <Link to="/careers"><strong>Facultades y carreras</strong><span>Consulta las escuelas profesionales.</span></Link>
          <Link to="/documents"><strong>Documentos oficiales</strong><span>Estatutos, resoluciones y trámites.</span></Link>
          <Link to="/suggestions"><strong>Buzón estudiantil</strong><span>Envía una consulta o sugerencia.</span></Link>
        </div>
      </section>

      <section className="editorial-access editorial-notices" aria-label="Campañas y bienestar">
        <h2>Campañas y bienestar</h2>
        <div className="editorial-access-grid">
          <Link to="/comunicados?cat=ayuda"><strong>Ayudas solidarias</strong><span>Conoce las campañas de apoyo.</span></Link>
          <Link to="/comunicados?cat=onomastico"><strong>Onomásticos</strong><span>Consulta los saludos de la comunidad.</span></Link>
          <Link to="/comunicados?cat=especial"><strong>Días especiales</strong><span>Fechas y conmemoraciones de la UNSCH.</span></Link>
          <Link to="/suggestions"><strong>Defensoría gremial</strong><span>Comunícate con la Federación.</span></Link>
        </div>
      </section>

      {/* ENCUESTA DE OPINIÓN ESTUDIANTIL INTERACTIVA */}
      <section className="home-poll-section" aria-label="Encuesta estudiantil">
        <div className="poll-container-box">
          <div className="poll-header-info">
            <span className="poll-badge">Participación estudiantil</span>
            <h3>Encuesta Universitaria del Mes</h3>
            <p>
              ¿Cuál de estos aspectos consideras prioritario para la fiscalización y acción gremial de la FUSCH en este semestre?
            </p>
          </div>

          <div className="poll-options-list">
            {pollOptions.map((opt) => {
              const isSelected = selectedPoll === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`poll-option-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleVote(opt.id)}
                  disabled={!!selectedPoll}
                >
                  {opt.text}{isSelected && ' · Seleccionada'}
                </button>
              );
            })}
          </div>

          {selectedPoll && (
            <div className="poll-voted-feedback">
              Tu voto se guardó en este navegador.
            </div>
          )}
        </div>
      </section>

      {/* SECCIÓN DE ESTADÍSTICAS */}
      <Stats />
    </div>
  );
}

export default Home;
