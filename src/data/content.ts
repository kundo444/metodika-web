/**
 * Textos de las secciones. Estado: PROPUESTA editorial para validar con el estudio.
 * Las fuentes de cada frase estan documentadas en CONTENT.md.
 */
export const HOME = {
  hero: {
    eyebrow: 'Estudio de arquitectura',
    lines: ['Arquitectura', 'con método.'],
    intro:
      'Proyectamos con una manera clara de trabajar: escuchar el lugar, definir la materia y construir con precisión.',
    cue: 'Scroll para explorar',
    alt: 'Estructura de madera y fachada de listones de madera con claraboyas, vista desde abajo',
  },
  intro: {
    label: 'Presentación',
    statement:
      'Cada obra empieza por un orden. Entendemos la arquitectura como un método: leer el lugar, elegir la materia y llevar la idea hasta el último detalle.',
    facts: [
      { k: 'Estudio', v: 'Proyecto METODIKA Arquitectos' },
      { k: 'Ubicación', v: 'Mar del Plata, Argentina' },
      { k: 'Dirección', v: 'Güemes 2476' },
    ],
  },
  featured: {
    label: 'Proyectos destacados',
    title: 'Proyectos',
    all: 'Ver todos los proyectos',
  },
  studio: {
    label: 'Estudio',
    title: 'Estudio',
    lead:
      'METODIKA es un estudio de arquitectura con base en Mar del Plata. Creemos que el proceso es tan importante como el resultado, y por eso trabajamos con una metodología clara, colaborativa y eficiente.',
    approachLabel: 'Enfoque proyectual',
    approach:
      'Combinamos análisis, creatividad y diseño consciente. Cada decisión se explica, se dibuja y se construye con el mismo criterio.',
    principles: [
      { n: '01', t: 'Lugar', d: 'Todo proyecto parte de entender el sitio, su clima y a quienes lo habitan.' },
      { n: '02', t: 'Materia', d: 'La materialidad define el carácter de la obra: tierra, hormigón, madera, luz.' },
      { n: '03', t: 'Método', d: 'Un recorrido ordenado, desde la primera idea hasta la obra terminada.' },
    ],
    imageAlt: 'Manos sobre un plano de arquitectura en una mesa de trabajo, con cuaderno, teléfono y casco',
    imageNote: 'Imagen de ejemplo del brand book. Reemplazar por fotografía del estudio.',
  },
  services: {
    label: 'Servicios',
    title: 'Servicios',
    note: 'Categorías provisorias, a validar por el estudio.',
    items: [
      { n: '01', t: 'Arquitectura', d: 'Proyecto de obra nueva y ampliaciones, del anteproyecto a la documentación ejecutiva.' },
      { n: '02', t: 'Diseño de interiores', d: 'Espacios pensados desde el uso, la luz y la elección de los materiales.' },
      { n: '03', t: 'Desarrollo de proyectos', d: 'Estudios previos, documentación y coordinación técnica para llevar la idea a obra.' },
      { n: '04', t: 'Dirección de obra', d: 'Seguimiento en obra para que lo proyectado se construya tal como fue pensado.' },
    ],
  },
  contact: {
    label: 'Contacto',
    lines: ['Hablemos de tu', 'próximo proyecto.'],
    lead: 'Contanos qué querés construir y empecemos a ordenarlo.',
    emailLabel: 'Escribinos',
    addressLabel: 'Estudio',
    socialLabel: 'Redes',
  },
  footer: {
    rights: 'Todos los derechos reservados.',
    top: 'Volver arriba',
  },
} as const;
