export interface ActivityItem {
  id: number;
  title: string;
  category: 'ayuda' | 'onomastico' | 'especial' | 'gestion' | 'social' | 'directiva';
  categoryLabel: string;
  badgeColor: string;
  folder: string;
  date: string;
  publishedOn?: string;
  publishedAt?: number;
  videoUrl?: string;
  description: string;
  images: string[];
}

// Catálogo original de publicaciones y sus galerías.
export const defaultActivities: ActivityItem[] = [
  // 1. AYUDAS SOLIDARIAS
  {
    id: 1,
    title: 'Campaña de apoyo estudiantil',
    category: 'ayuda',
    categoryLabel: '🤝 Ayudas Solidarias',
    badgeColor: '#DC2626',
    folder: '/images/ayudas_solidarias/',
    date: '2 de diciembre de 2026',
    publishedOn: '2026-12-02',
    description: 'Campaña solidaria de la FUSCH. Consulta el afiche para conocer cómo colaborar.',
    images: ['1.jpg']
  },
  {
    id: 21,
    title: 'Archivo de ayudas solidarias',
    category: 'ayuda',
    categoryLabel: 'Ayudas solidarias',
    badgeColor: '#9f1239',
    folder: '/images/ayudas_solidarias/',
    date: '15 de Octubre, 2026',
    description: 'Afiche de una campaña anterior de la FUSCH.',
    images: ['810319735_1395608699388982_405475586826371766_n.jpg']
  },
  // 2. ONOMÁSTICOS
  {
    id: 2,
    title: 'Onomásticos',
    category: 'onomastico',
    categoryLabel: '🎂 Onomásticos',
    badgeColor: '#D97706',
    folder: '/images/onomasticos/',
    date: '15 de Octubre, 2026',
    description: 'Saludos de onomásticos y felicitaciones a los miembros de la comunidad universitaria.',
    images: [
      '841399637_1647768973435010_1674733101720686247_n.jpg',
      '840205500_28377993375156016_1992426705842893074_n.jpg',
      '813837166_1702027207763997_8728016022471972766_n.jpg',
      '794385412_1653904689632424_8775557392711405421_n.jpg'
    ]
  },
  // 3. DÍAS ESPECIALES
  {
    id: 3,
    title: 'Días Especiales',
    category: 'especial',
    categoryLabel: '🎉 Días Especiales',
    badgeColor: '#7C3AED',
    folder: '/images/dia_especial/',
    date: '15 de Octubre, 2026',
    description: 'Conmemoraciones, efemérides y fechas especiales de la Universidad Nacional de San Cristóbal de Huamanga.',
    images: [
      '848599266_1127415186532230_5976463160219825948_n.jpg',
      '845120850_1131398069452219_4788479476664823161_n.jpg',
      '844795696_2176411882951229_2503316662392301829_n.jpg',
      '841084044_1600755364288954_1153256168714323550_n.jpg',
      '840206486_1114286211148526_7329106095600845277_n.jpg',
      '835529226_1539555247936830_1639236503458719857_n.jpg',
      '830393377_886753837739530_1018346920388592325_n.jpg',
      '825352789_1638382007633846_5692551207411486617_n.jpg',
      '819484446_1972220706779960_6816045905262048813_n.jpg',
      '814818140_1126033486566100_4098369484521653448_n.jpg',
      '813698111_994943726954267_8845653965029272913_n.jpg'
    ]
  },
  // 4. DEBATE REGIONAL
  {
    id: 4,
    title: 'Debate Regional',
    category: 'gestion',
    categoryLabel: '🏛️ Debate Regional',
    badgeColor: '#2563EB',
    folder: '/images/debate_regional/',
    date: 'Octubre, 2026',
    description: 'Debate regional universitario con participación estudiantil y análisis de propuestas gremiales e institucionales.',
    images: [
      '829783614_1730973715026501_4927957782300185680_n.jpg',
      '829806363_1971669160177628_2286302360925085571_n.jpg',
      '830325439_2075355510038545_1599445567924884715_n.jpg',
      '830459245_1575675077576032_890599218651536649_n.jpg',
      '830966946_1035467659543596_6665911824464550745_n.jpg',
      '831237323_970470842762443_7873005482798340606_n.jpg',
      '831342058_1640779597397643_277016593000185517_n.jpg',
      '831534499_2290245995067116_4614162295842666486_n.jpg',
      '831674771_4510151509223338_4910345958765653251_n.jpg',
      '831762340_4576777682606979_2937657204397609004_n.jpg',
      '831959199_2339241366838284_8688114503097997691_n.jpg',
      '832520917_1131254459433351_4413713027124670349_n.jpg',
      '832527843_1439554434724717_177886606319018809_n.jpg',
      '833764333_2634323627038112_1232885881814488150_n.jpg',
      '833913853_1574264100470831_6193998351053331361_n.jpg',
      '834802137_28425314120471808_8031589105829396354_n.jpg',
      '835511180_2255958785189647_5359715723809306497_n.jpg'
    ]
  },
  // 5. FIESTA DE LA JUVENTUD
  {
    id: 5,
    title: 'Fiesta de la Juventud',
    category: 'especial',
    categoryLabel: '🎉 Fiesta de la Juventud',
    badgeColor: '#EC4899',
    folder: '/images/fiesta_juventud/',
    date: 'Septiembre, 2026',
    description: 'Jornada de integración, confraternidad y recreación estudiantil de la juventud universitaria de la UNSCH.',
    images: [
      '825267872_1954204668579253_5585902651032828679_n.jpg',
      '825268291_1725258715246165_1618715306472488476_n.jpg',
      '825273280_1402121878095340_8881452086895297813_n.jpg',
      '825273429_2021746595263207_4137763467403576684_n.jpg',
      '825278535_1566422184763000_7549055317951464284_n.jpg',
      '825278775_1135186989015496_4512753063654588250_n.jpg',
      '825278784_1055597570645909_9030828714501720814_n.jpg',
      '825279041_914490328186423_847046694678319263_n.jpg',
      '825279229_1062842353227311_4041097632720474643_n.jpg',
      '825279313_4550223471902522_7010823925588269944_n.jpg',
      '825279353_1112133384588271_4384633870400266366_n.jpg',
      '825279651_2232221217509175_6324594851990781934_n.jpg',
      '825292037_998176583306973_7609531778050875951_n.jpg',
      '825292105_1399059628446669_671717546233652440_n.jpg',
      '825329166_1083793601022725_7323901817143109128_n.jpg',
      '825329795_4464125363901693_6923597314819414160_n.jpg',
      '825340236_1786394169343934_4175304627796928685_n.jpg',
      '825340440_4606356416266657_7812873163418300855_n.jpg',
      '825340484_1611204664041386_8846890954205976673_n.jpg',
      '825340765_1130152143212068_3191959529925235736_n.jpg',
      '826967825_1907899667283028_7113794245798787204_n.jpg'
    ]
  },
  // 6. ÁREAS VERDES
  {
    id: 6,
    title: 'Áreas Verdes',
    category: 'social',
    categoryLabel: '🌱 Áreas Verdes',
    badgeColor: '#059669',
    folder: '/images/areas_verdes/',
    date: '10 de Septiembre, 2026',
    description: 'Jornada de arborización, siembra de plantones y recuperación de áreas verdes en la Ciudad Universitaria.',
    images: ['1.jpg', '2.jpg', '3.jpg', '4.jpg', '5.jpg']
  },
  // 7. CINCO ESCUELAS
  {
    id: 7,
    title: 'Cinco Escuelas',
    category: 'gestion',
    categoryLabel: '🏛️ Cinco Escuelas',
    badgeColor: '#2563EB',
    folder: '/images/cinco_escuelas/',
    date: '10 de Septiembre, 2026',
    description: 'Movilización pacífica y mesa de trabajo de las cinco escuelas profesionales de la Facultad de Ciencias Agrarias en el Rectorado.',
    images: ['imagen1.jpg', 'imagen2.jpg', 'imagen3.jpg', 'imagen4.jpg', 'imagen5.jpg', 'imagen6.jpg', 'imagen7.jpg', 'imagen8.jpg', 'imagen9.jpg']
  },
  // 8. VISITA COMEDOR (PECS)
  {
    id: 8,
    title: 'Visita Comedor (PECS)',
    category: 'gestion',
    categoryLabel: '🍽️ Visita Comedor',
    badgeColor: '#DC2626',
    folder: '/images/visita-comedor/',
    date: '7 de Septiembre, 2026',
    description: 'Supervisión y evaluación del predio recuperado PECS para garantizar el servicio de los comensales universitarios.',
    images: ['1.png', '2.png', '3.png', '4.png', '5.png']
  },
  // 9. MINKA
  {
    id: 9,
    title: 'Minka Universitaria',
    category: 'social',
    categoryLabel: '🌿 Minka',
    badgeColor: '#0D9488',
    folder: '/images/minka/',
    date: '6 de Septiembre, 2026',
    description: 'Jornada de limpieza y mejora comunitaria de los espacios y pabellones de la Ciudad Universitaria.',
    images: ['imagen1.jpg', 'imagen2.jpg', 'imagen3.jpg', 'imagen4.jpg', 'imagen5.jpg', 'imagen6.jpg', 'imagen7.jpg', 'imagen8.jpg', 'imagen9.jpg']
  },
  // 10. NUEVA CARRERA PICHARI
  {
    id: 10,
    title: 'Nueva Carrera Pichari',
    category: 'gestion',
    categoryLabel: '🎓 Sede Pichari',
    badgeColor: '#2563EB',
    folder: '/images/nueva_carrera_pichari/',
    date: '4 de Septiembre, 2026',
    description: 'Aprobación e inclusión de la Escuela Profesional de Administración de Empresas para la sede de Pichari.',
    images: ['foto1.jpg', 'foto2.jpg', 'foto3.jpg', 'foto4.jpg']
  },
  // 11. POLIDEPORTIVO PICHARI
  {
    id: 11,
    title: 'Polideportivo Pichari',
    category: 'gestion',
    categoryLabel: '🏗️ Polideportivo Pichari',
    badgeColor: '#D97706',
    folder: '/images/polideportivo_pichari/',
    date: '4 de Septiembre, 2026',
    description: 'Colocación de la primera piedra del polideportivo de la Escuela Profesional de Ingeniería Agroforestal en Pichari.',
    images: ['imagen1.jpg', 'imagen2.jpg', 'imagen3.jpg']
  },
  // 12. SIMULACRO UNSCH
  {
    id: 12,
    title: 'Simulacro UNSCH',
    category: 'gestion',
    categoryLabel: '🏛️ Simulacro UNSCH',
    badgeColor: '#F59E0B',
    folder: '/images/simulacro_unsch/',
    date: 'Agosto, 2026',
    description: 'Participación en el Simulacro Nacional Multipeligro en todos los pabellones de la Universidad Nacional de San Cristóbal de Huamanga.',
    images: [
      '799404705_954775091006085_6853324726728218399_n.jpg',
      '799601764_954775497672711_3019285253327879525_n.jpg',
      '800115104_954775654339362_8892252238892346009_n.jpg',
      '800781041_954775001006094_4417042425469528584_n.jpg',
      '806987381_954775354339392_2975545145177421769_n.jpg',
      '813282286_954775881006006_8013079292609054661_n.jpg',
      '813406727_954775134339414_8724866368444200102_n.jpg',
      '813520334_954775401006054_8206270153992858936_n.jpg',
      '813520341_954775057672755_2467058899493023828_n.jpg',
      '813785776_954775991005995_5007732909929775353_n.jpg',
      '813825505_954775607672700_4516047061142488896_n.jpg',
      '813825524_954775037672757_2101254822720653177_n.jpg',
      '813878291_954775277672733_849216405901522045_n.jpg',
      '813966718_954775064339421_2036499087601372758_n.jpg',
      '814406904_954775274339400_3632467641056910809_n.jpg'
    ]
  },
  // 13. CONSEJO REGIONAL
  {
    id: 13,
    title: 'Consejo Regional',
    category: 'gestion',
    categoryLabel: '🏛️ Consejo Regional',
    badgeColor: '#2563EB',
    folder: '/images/consejo-regional/',
    date: '26 de Agosto, 2026',
    description: 'Reunión del Consejo Regional para presupuesto participativo y representatividad gremial estudiantil.',
    images: ['diseno-41.png', 'diseno-42.png', 'diseno-43.png']
  },
  // 14. MESA DE DIÁLOGO
  {
    id: 14,
    title: 'Mesa de Diálogo',
    category: 'gestion',
    categoryLabel: '📢 Mesa de Diálogo',
    badgeColor: '#2563EB',
    folder: '/images/mesa-dialogo/',
    date: '26 de Agosto, 2026',
    description: 'Espacio de diálogo entre representantes estudiantiles y autoridades para resolver demandas académicas.',
    images: ['sa.png', 'sa1.png', 'sa2.png', 'sa3.png']
  },
  // 15. REUNIÓN GORE
  {
    id: 15,
    title: 'Reunión GORE',
    category: 'gestion',
    categoryLabel: '📜 Reunión GORE',
    badgeColor: '#2563EB',
    folder: '/images/reunion-gore/',
    date: '26 de Agosto, 2026',
    description: 'Reunión con el Gobierno Regional para la firma y seguimiento de convenios interinstitucionales.',
    images: ['fusch.png', 'FUSCH2.png', 'FUSCH3.png', 'FUSCH4.png']
  },
  // 16. VISITA COMEDOR JULIO
  {
    id: 16,
    title: 'Nuevo Comedor Universitario',
    category: 'gestion',
    categoryLabel: '🍽️ Comedor Universitario',
    badgeColor: '#DC2626',
    folder: '/images/visita-comedor-julio/',
    date: '26 de Agosto, 2026',
    description: 'Visita e inspección al comedor universitario para supervisar la calidad de atención y sus instalaciones.',
    images: ['2-1.png', '3-1.png', '4-1.png', '5-1.png', '6-1.png', '7-1.png', '8-1.png', '8-2.png']
  },
  // 17. LABOR SOCIAL
  {
    id: 17,
    title: 'Labor Social',
    category: 'social',
    categoryLabel: '🌿 Labor Social',
    badgeColor: '#0D9488',
    folder: '/images/labor-social/',
    date: '25 de Agosto, 2026',
    description: 'Jornada de labor social y apoyo comunitario en la comunidad de Huascahura.',
    images: ['7.png', '8.png', '9.png', '10.png', '11.png', '12.png', '13.png', '14.png']
  },
  // 18. MESA TÉCNICA
  {
    id: 18,
    title: 'Mesa Técnica',
    category: 'gestion',
    categoryLabel: '🏛️ Mesa Técnica',
    badgeColor: '#2563EB',
    folder: '/images/mesa-tecnica/',
    date: '25 de Agosto, 2026',
    description: 'Reunión técnica de coordinación con el consejo regional para planificación del semestre académico.',
    images: ['1.png', '2.png', '3.png', '4.png', '5.png', '6.png', '7.png', '8.png', '9.png']
  },
  // 19. REUNIÓN GOBIERNO
  {
    id: 19,
    title: 'Reunión Gobierno Regional',
    category: 'gestion',
    categoryLabel: '🤝 Reunión Gobierno',
    badgeColor: '#059669',
    folder: '/images/reunion-gobierno/',
    date: '25 de Agosto, 2026',
    description: 'Reunión con el Gobierno Regional para gestionar mejoras y financiamiento de infraestructura universitaria.',
    images: ['1.png', '2.png', '3.png', '4.png', '5.png', '6.png', '7.png', '8.png', '9.png']
  },
  // 20. ENTREGA DE RESOLUCIÓN
  {
    id: 20,
    title: 'Entrega de Resolución',
    category: 'directiva',
    categoryLabel: 'Junta directiva',
    badgeColor: '#2563EB',
    folder: '/images/entrega-resolucion/',
    date: '25 de Agosto, 2026',
    description: 'Entrega oficial de resoluciones gremiales a los representantes de la Federación Universitaria.',
    images: ['resolucion.jpeg']
  }
];

