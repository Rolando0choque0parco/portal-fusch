import { defaultActivities, type ActivityItem } from '../../data/activities';
import { sortActivities, usePortalContent } from '../../services/portalContent';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import './Activities.css';

const CATEGORY_FILTERS = [
  { key: 'todos', label: '🌟 Todos los Posts', icon: '🌐' },
  { key: 'ayuda', label: '🤝 Ayudas Solidarias', icon: '❤️' },
  { key: 'onomastico', label: '🎂 Onomásticos', icon: '🎉' },
  { key: 'especial', label: '🎉 Días Especiales', icon: '✨' },
  { key: 'gestion', label: '🏛️ Gestión Universitaria', icon: '🏛️' },
  { key: 'social', label: '🌿 Compromiso Social', icon: '🤝' },
];

function Activities() {
  const { items } = usePortalContent('activities', defaultActivities);
  const activities = useMemo(() => sortActivities(items), [items]);
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('cat');
  const activeCategory = CATEGORY_FILTERS.some(option => option.key === category) ? category : 'todos';
  const targetPost = searchParams.get('post');
  useEffect(() => {
    if (targetPost && activities.some(activity => String(activity.id) === targetPost)) {
      document.getElementById('post-' + targetPost)?.scrollIntoView({ block: 'start' });
    }
  }, [targetPost, activities]);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modos de vista: 'cinema' (90% de pantalla) o 'grid' (mosaico completo)
  const [viewModes, setViewModes] = useState<Record<number, 'cinema' | 'grid'>>({});

  // Estado de reproducción automática tipo diapositivas
  const [playingState, setPlayingState] = useState<Record<number, boolean>>({});

  // Botón flotante Volver Arriba y porcentaje de scroll
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Listener de scroll para el botón flotante y progreso
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      const current = window.scrollY;
      if (totalScroll > 0) {
        setScrollProgress(Math.min(100, Math.round((current / totalScroll) * 100)));
      }
      setShowScrollTop(current > 450);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Manejo de índices de fotos para cada actividad
  const [currentIndices, setCurrentIndices] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {};
    activities.forEach((act) => {
      initial[act.id] = 0;
    });
    return initial;
  });

  // Slideshow automático para publicaciones en modo reproducción
  useEffect(() => {
    const activePlayIds = Object.keys(playingState).filter((id) => playingState[Number(id)]);
    if (activePlayIds.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndices((prev) => {
        const next = { ...prev };
        activePlayIds.forEach((idStr) => {
          const id = Number(idStr);
          const act = activities.find((a) => a.id === id);
          if (act && act.images.length > 1) {
            next[id] = ((prev[id] ?? 0) + 1) % act.images.length;
          }
        });
        return next;
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [playingState, activities]);

  // Reacciones "Me gusta" por actividad guardadas de forma persistente y robusta
  const [likes, setLikes] = useState<Record<number, number>>(() => {
    const stored = localStorage.getItem('fusch_activities_likes');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        // Fallback
      }
    }
    const initial: Record<number, number> = {};
    activities.forEach((act, i) => {
      initial[act.id] = 30 + (i * 9) % 45;
    });
    return initial;
  });

  const [userLiked, setUserLiked] = useState<Record<number, boolean>>(() => {
    const stored = localStorage.getItem('fusch_user_liked_posts');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        // Fallback
      }
    }
    return {};
  });

  // Función de Like interactiva y persistente
  const handleLike = (actId: number) => {
    const wasLiked = !!userLiked[actId];
    const willBeLiked = !wasLiked;
    const countChange = willBeLiked ? 1 : -1;

    setUserLiked((prevUserLiked) => {
      const nextUserLiked = { ...prevUserLiked, [actId]: willBeLiked };
      localStorage.setItem('fusch_user_liked_posts', JSON.stringify(nextUserLiked));
      return nextUserLiked;
    });

    setLikes((prevLikes) => {
      const currentCount = prevLikes[actId] ?? 0;
      const nextCount = Math.max(0, currentCount + countChange);
      const nextLikes = { ...prevLikes, [actId]: nextCount };
      localStorage.setItem('fusch_activities_likes', JSON.stringify(nextLikes));
      return nextLikes;
    });
  };

  const togglePlay = (actId: number) => {
    setPlayingState((prev) => ({
      ...prev,
      [actId]: !prev[actId]
    }));
  };

  const toggleViewMode = (actId: number) => {
    setViewModes((prev) => ({
      ...prev,
      [actId]: prev[actId] === 'grid' ? 'cinema' : 'grid'
    }));
  };

  // Toast flotante
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleShareWhatsApp = (act: ActivityItem) => {
    const text = `📢 *${act.title}*\n${act.description}\n\nConoce más en el Portal Oficial de la FUSCH: https://portal-fusch.edu.pe/activities`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleCopyLink = (act: ActivityItem) => {
    const url = `${window.location.origin}/activities?post=${act.id}`;
    navigator.clipboard.writeText(url).then(() => {
      showToast('¡Enlace copiado al portapapeles! 📋');
    }).catch(() => {
      showToast('Enlace listo para compartir');
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryChange = (key: string) => {
    if (key === 'todos') {
      searchParams.delete('cat');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ cat: key });
    }
  };

  // Filtros sobre el orden de publicación
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const matchesCategory = activeCategory === 'todos' || act.category === activeCategory;
      const matchesSearch =
        searchTerm.trim() === '' ||
        act.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        act.description.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm, activities]);

  // Manejador táctil para deslizar fotos en celular
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = (actId: number, imagesLength: number) => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        // swipe izquierda -> siguiente
        setCurrentIndices((prev) => ({
          ...prev,
          [actId]: ((prev[actId] ?? 0) + 1) % imagesLength
        }));
      } else {
        // swipe derecha -> anterior
        setCurrentIndices((prev) => ({
          ...prev,
          [actId]: ((prev[actId] ?? 0) - 1 + imagesLength) % imagesLength
        }));
      }
    }
  };

  return (
    <div className="activities-feed-wrapper">
      {/* Toast flotante */}
      {toastMessage && <div className="activity-toast">{toastMessage}</div>}

      <header className="activities-feed-hero">
        <h1 className="feed-hero-title">Actividades FUSCH</h1>
        <p className="feed-hero-subtitle">Publicaciones de la Federación, de la más reciente a la más antigua.</p>

        {/* Barra de Filtros y Búsqueda Interactiva */}
        <div className="feed-controls-container">
          <div className="feed-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              aria-label="Buscar actividades"
              placeholder="Buscar actividades"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="feed-search-input"
            />
            {searchTerm && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchTerm('')}
              >
                ✕
              </button>
            )}
          </div>

          <div className="feed-category-pills" aria-label="Categorías">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat.key}
                type="button"
                aria-pressed={activeCategory === cat.key}
                className={`feed-pill-btn ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat.key)}
              >
                <span>{cat.label}</span>
                {cat.key === 'ayuda' && <span className="pill-urgent-dot" title="Campaña activa" />}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Lista de Publicaciones Estilo Red Social */}
      <div className="feed-posts-container">
        {filteredActivities.length === 0 ? (
          <div className="feed-empty-state">
            <span className="empty-icon">📭</span>
            <h3>No se encontraron publicaciones</h3>
            <p>Intenta con otra palabra clave o selecciona otra categoría.</p>
            <button
              type="button"
              className="reset-filter-btn"
              onClick={() => {
                setSearchTerm('');
              }}
            >
              Ver todas las publicaciones
            </button>
          </div>
        ) : (
          filteredActivities.map((activity) => {
            const currentIndex = currentIndices[activity.id] ?? 0;
            const currentImgFile = activity.images[currentIndex] || activity.images[0];
            const fullImgPath = `${activity.folder}${currentImgFile}`;
            const isLiked = !!userLiked[activity.id];
            const likeCount = likes[activity.id] || 0;
            const isGrid = viewModes[activity.id] === 'grid';
            const isAutoPlaying = !!playingState[activity.id];

            return (
              <article
                key={activity.id}
                id={`post-${activity.id}`}
                className="social-post-card"
              >
                {/* Cabecera estilo Post de Red Social */}
                <div className="post-header">
                  <div className="post-author-box">
                    <div className="post-avatar-wrapper">
                      <img
                        src="/images/NUEVO LOGO.png"
                        alt="Logo FUSCH"
                        className="post-avatar-img"
                      />
                    </div>
                    <div className="post-meta">
                      <div className="author-title-row">
                        <h4 className="author-name">Federación Universitaria (FUSCH)</h4>
                        <span className="verified-badge" title="Cuenta Institucional Oficial">✓</span>
                      </div>
                      <div className="author-sub-row">
                        <span className="post-date">{activity.date}</span>
                        {activity.videoUrl && <a className="post-video-link" href={activity.videoUrl} target="_blank" rel="noreferrer">Ver video</a>}
                        <span className="post-dot-separator">•</span>
                        <span
                          className="post-category-tag"
                          style={{
                            backgroundColor: `${activity.badgeColor}1A`,
                            color: activity.badgeColor,
                            borderColor: `${activity.badgeColor}4D`
                          }}
                        >
                          {activity.categoryLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="post-header-actions">
                    {/* Switch de Modo Cuadrícula vs Modo Cine 90% */}
                    {activity.images.length > 1 && (
                      <button
                        type="button"
                        className={`view-mode-toggle-btn ${isGrid ? 'grid-active' : ''}`}
                        onClick={() => toggleViewMode(activity.id)}
                        title={isGrid ? 'Cambiar a modo cine 90%' : 'Ver cuadrícula de todas las fotos'}
                      >
                        {isGrid ? '🎬 Modo Cine 90%' : `🖼️ Mosaico (${activity.images.length} fotos)`}
                      </button>
                    )}

                    <button
                      type="button"
                      className="header-share-btn"
                      onClick={() => handleShareWhatsApp(activity)}
                      title="Compartir directo a WhatsApp"
                    >
                      <span className="share-icon">📲</span>
                      <span className="share-label">Compartir</span>
                    </button>
                  </div>
                </div>

                {/* Contenido textual del Post */}
                <div className="post-text-body">
                  <h2 className="post-title">{activity.title}</h2>
                  <p className="post-description">{activity.description}</p>
                </div>

                {/* =========================================================
                    MODO CINE (90% DE PANTALLA) O MODO CUADRÍCULA
                    ========================================================= */}
                {isGrid ? (
                  /* MODO CUADRÍCULA / MOSAICO DE FOTOS ESTILO PINTEREST / INSTAGRAM */
                  <div className="post-grid-gallery">
                    {activity.images.map((imgName, gIdx) => {
                      const gPath = `${activity.folder}${imgName}`;
                      return (
                        <div
                          key={gIdx}
                          className="grid-photo-card"
                          onClick={() => setLightboxImage(gPath)}
                          title="Haz clic para ver pantalla completa"
                        >
                          <img
                            src={gPath}
                            alt={`${activity.title} - Foto ${gIdx + 1}`}
                            className="grid-photo-img"
                            loading="lazy"
                          />
                          <div className="grid-photo-overlay">
                            <span>🔍 Ver foto {gIdx + 1}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* VISUALIZADOR INMERSIVO: IMAGEN QUE OCUPA EL 90% DE LA PANTALLA */
                  <div
                    className="post-media-screen"
                    onTouchStart={handleTouchStart}
                    onTouchMove={(e) => {
                      touchEndX.current = e.targetTouches[0].clientX;
                    }}
                    onTouchEnd={() => handleTouchEnd(activity.id, activity.images.length)}
                  >
                    {/* Capa de fondo desenfocado cinematográfico de la misma foto */}
                    <div
                      className="media-backdrop-blur"
                      style={{ backgroundImage: `url(${fullImgPath})` }}
                    />

                    {/* Foto Principal Nítida en Alta Resolución */}
                    <div
                      className="media-image-frame"
                      onClick={() => setLightboxImage(fullImgPath)}
                      title="Haz clic para abrir pantalla completa"
                    >
                      <img
                        src={fullImgPath}
                        alt={`${activity.title} - Foto ${currentIndex + 1}`}
                        className="media-main-img"
                        loading="lazy"
                      />
                    </div>

                    {/* Barra Superior Flotante de Herramientas Ergonómicas */}
                    <div className="media-controls-top" onClick={(e) => e.stopPropagation()}>
                      <div className="media-counter-badge">
                        📸 {currentIndex + 1} / {activity.images.length} fotos
                      </div>

                      <div className="media-top-tools">
                        {/* Botón Reproducción Automática */}
                        {activity.images.length > 1 && (
                          <button
                            type="button"
                            className={`media-tool-btn play-btn ${isAutoPlaying ? 'active-play' : ''}`}
                            onClick={() => togglePlay(activity.id)}
                            title={isAutoPlaying ? 'Pausar reproducción' : 'Iniciar diapositivas automáticas'}
                          >
                            <span>{isAutoPlaying ? '⏸️ Pausar' : '▶️ Diapositivas'}</span>
                          </button>
                        )}

                        {/* Botón Descargar Foto HD */}
                        <a
                          href={fullImgPath}
                          download={`${activity.title.replace(/\s+/g, '_')}_foto_${currentIndex + 1}.jpg`}
                          className="media-tool-btn download-btn"
                          title="Descargar foto original en alta resolución"
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span>⬇️ Descargar HD</span>
                        </a>

                        {/* Botón Pantalla Completa */}
                        <button
                          type="button"
                          className="media-tool-btn fullscreen-btn"
                          onClick={() => setLightboxImage(fullImgPath)}
                          title="Ampliar a pantalla completa"
                        >
                          <span>⛶ Pantalla completa</span>
                        </button>
                      </div>
                    </div>

                    {/* Flechas ergonómicas de navegación si hay más de 1 imagen */}
                    {activity.images.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="media-nav-arrow arrow-left"
                          onClick={(e) => {
                            e.stopPropagation();
                            const prevIndex =
                              (currentIndex - 1 + activity.images.length) % activity.images.length;
                            setCurrentIndices((prev) => ({ ...prev, [activity.id]: prevIndex }));
                          }}
                          aria-label="Foto anterior"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          className="media-nav-arrow arrow-right"
                          onClick={(e) => {
                            e.stopPropagation();
                            const nextIndex = (currentIndex + 1) % activity.images.length;
                            setCurrentIndices((prev) => ({ ...prev, [activity.id]: nextIndex }));
                          }}
                          aria-label="Siguiente foto"
                        >
                          ›
                        </button>
                      </>
                    )}

                    {/* Barra de progreso de diapositiva activa si está en reproducción */}
                    {isAutoPlaying && <div className="media-progress-bar-animated" />}
                  </div>
                )}

                {/* Tira interactiva de miniaturas (Photo Strip) si tiene más de 1 foto y está en modo cine */}
                {!isGrid && activity.images.length > 1 && (
                  <div className="post-thumbnails-strip">
                    {activity.images.map((imgName, thumbIdx) => {
                      const thumbPath = `${activity.folder}${imgName}`;
                      return (
                        <button
                          key={thumbIdx}
                          type="button"
                          className={`post-thumb-btn ${thumbIdx === currentIndex ? 'active' : ''}`}
                          onClick={() =>
                            setCurrentIndices((prev) => ({ ...prev, [activity.id]: thumbIdx }))
                          }
                          aria-label={`Ver foto ${thumbIdx + 1}`}
                        >
                          <img
                            src={thumbPath}
                            alt={`Miniatura ${thumbIdx + 1}`}
                            className="post-thumb-img"
                            loading="lazy"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Barra de interacción social inferior */}
                <div className="post-actions-bar">
                  <div className="left-interactions">
                    <button
                      type="button"
                      className={`social-action-btn like-btn ${isLiked ? 'liked' : ''}`}
                      onClick={() => handleLike(activity.id)}
                      aria-pressed={isLiked}
                      title={isLiked ? 'Ya no me gusta' : 'Me gusta'}
                    >
                      <span className="action-icon">{isLiked ? '❤️' : '🤍'}</span>
                      <span className="action-text">{isLiked ? 'Te gusta' : 'Me gusta'}</span>
                      <span className="action-counter">{likeCount}</span>
                    </button>

                    <button
                      type="button"
                      className="social-action-btn whatsapp-action"
                      onClick={() => handleShareWhatsApp(activity)}
                    >
                      <span className="action-icon">💬</span>
                      <span className="action-text">WhatsApp</span>
                    </button>
                  </div>

                  <div className="right-interactions">
                    <button
                      type="button"
                      className="social-action-btn copy-btn"
                      onClick={() => handleCopyLink(activity)}
                      title="Copiar enlace de esta publicación"
                    >
                      <span className="action-icon">🔗</span>
                      <span className="action-text">Copiar enlace</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* BOTÓN FLOTANTE PARA VOLVER ARRIBA CON INDICADOR DE PROGRESO */}
      {showScrollTop && (
        <button
          type="button"
          className="scroll-top-fab"
          onClick={scrollToTop}
          title={`Volver arriba (${scrollProgress}%)`}
          aria-label="Volver arriba"
        >
          <span className="scroll-arrow">↑</span>
          <span className="scroll-label">{scrollProgress}%</span>
        </button>
      )}

      {/* MODAL LIGHTBOX A PANTALLA COMPLETA AL HACER CLIC */}
      {lightboxImage && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="lightbox-close-btn"
            onClick={() => setLightboxImage(null)}
            title="Cerrar (Esc)"
          >
            ✕ Cerrar
          </button>
          <img
            src={lightboxImage}
            alt="Fotografía en alta definición"
            className="lightbox-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}

export default Activities;