export interface MemberItem {
  id: number;
  name: string;
  role: string;
  category: 'presidencia' | 'secretaria';
  photo: string;
  commitment: string;
  tag?: string;
}

export const defaultMembers: MemberItem[] = [
  {
    id: 1,
    name: 'Rivaldo Vila Mauricio',
    role: 'Presidente',
    category: 'presidencia',
    photo: '/images/integrantes_sin_editar/presidente.jpeg',
    commitment: 'Comprometido con la defensa de la gratuidad, calidad académica y la transparencia absoluta en favor de la comunidad estudiantil.',
    tag: 'Presidencia FUSCH'
  },
  {
    id: 2,
    name: 'Henry Salvatierra Perez',
    role: 'Vicepresidente',
    category: 'presidencia',
    photo: '/images/integrantes_sin_editar/vicepresidente.jpeg',
    commitment: 'Articulando el diálogo permanente entre facultades y fiscalizando las obras y servicios prioritarios de la universidad.',
    tag: 'Vicepresidencia'
  },
  {
    id: 3,
    name: 'Zahira Zaga Salcedo',
    role: 'Secretaria de Actas y Archivos',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de actas y archivos.jpeg',
    commitment: 'Custodiando con rigor la memoria institucional, documentación transparente y difusión oportuna de acuerdos de asamblea.'
  },
  {
    id: 4,
    name: 'Rolando Choque Parco',
    role: 'Secretario de Cultura',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de cultura.jpeg',
    commitment: 'Promoviendo el rescate de nuestras raíces andinas, el arte, la música y la identidad cultural san cristobalina.'
  },
  {
    id: 5,
    name: 'Romel Huaman Mendoza',
    role: 'Secretario de Deportes',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de deportes.jpeg',
    commitment: 'Impulsando el deporte formativo y competitivo, torneos interfacultades y modernización de campos deportivos.'
  },
  {
    id: 6,
    name: 'Deisy Algoner Lima',
    role: 'Secretaria de Economía',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de economia.jpeg',
    commitment: 'Gestión austera, fiscalización permanente y rendición de cuentas pública en cada recurso estudiantil.'
  },
  {
    id: 7,
    name: 'Katherin Gonzales Cuchuri',
    role: 'Secretaria de Investigación e Innovación',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de investigacion.jpeg',
    commitment: 'Fomentando semilleros científicos, financiamiento de proyectos de tesis y publicaciones de impacto regional.'
  },
  {
    id: 8,
    name: 'Jhordan Mendoza Gómez',
    role: 'Secretario de Organización',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de organizacion.jpeg',
    commitment: 'Fortaleciendo la unidad gremial, articulación con centros federados y la representatividad en cada escuela.'
  },
  {
    id: 9,
    name: 'Celestina Cusi Angulo',
    role: 'Secretaria de Prensa y Propaganda',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de prensa y propaganda.jpeg',
    commitment: 'Garantizando una comunicación moderna, veraz y transparente a través de todos los canales informativos de la FUSCH.'
  },
  {
    id: 10,
    name: 'Ruth Aponte Limache',
    role: 'Secretaria de Proyección Social',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de proyeccion social.jpeg',
    commitment: 'Vinculando la universidad con las comunidades altoandinas mediante voluntariado social y apoyo solidario continuo.'
  },
  {
    id: 11,
    name: 'Carol Espillco Peralta',
    role: 'Secretaria de Relaciones Exteriores',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de relaciones exteriores.jpeg',
    commitment: 'Consolidando lazos estratégicos con federaciones universitarias del Perú y convenios de apoyo institucional.'
  },
  {
    id: 12,
    name: 'Yosselin Mancco Calderón',
    role: 'Secretaria de Salud y Nutrición',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretaria de salud.jpeg',
    commitment: 'Velando por la inocuidad y balance nutricional del comedor universitario y campañas de prevención sanitaria.'
  },
  {
    id: 13,
    name: 'Felipe Espino Huallpa',
    role: 'Secretario de Asistencia Social',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretario de asistencia social.jpeg',
    commitment: 'Acompañamiento prioritario a compañeros en situación de vulnerabilidad, becas y bienestar socioemocional.'
  },
  {
    id: 14,
    name: 'Fray Huaman Lope',
    role: 'Secretario de Asuntos Académicos',
    category: 'secretaria',
    photo: '/images/integrantes_sin_editar/secretario de asuntos academicos.jpeg',
    commitment: 'Defensa de los derechos pedagógicos, mejora de los planes de estudio y transparencia en la evaluación docente.'
  }
];

