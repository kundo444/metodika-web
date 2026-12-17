/**
 * PORTFOLIO. Separado de la presentacion para poder agregar o reemplazar proyectos
 * sin tocar componentes (y para conectarlo a un CMS mas adelante).
 *
 * Authogar y Proyecto Oficinas usan fotografias reales enviadas por el estudio; ubicacion, año y estado
 * fueron confirmados por el estudio. Konke usa fotografias; Bob Milanga, JBG, G55 y Vestuarios Kimberley,
 * renders. En estos cinco solo se cargaron los datos que figuran en el material recibido (los PDF de
 * Bob Milanga y Kimberley); lo que falta queda en null y la ficha lo omite (ver CONTENT.md).
 * Para agregar un proyecto: copiar un objeto, cambiar `slug`, textos e imagenes
 * (ver README.md > "Como cargar proyectos").
 *
 * Las fotos se muestran siempre completas, con su proporcion original: la composicion de la galeria
 * sale del orden y del tipo de bloque, nunca de recortarlas.
 */

export type Media = { image: string; alt: string; position?: string };
export type Shot = { image: string; alt: string };

/** Par "antes / despues". `slider` solo cuando las dos tomas estan encuadradas casi igual. */
export type ComparePair = {
  before: Shot;
  after: Shot;
  label?: string;
  slider?: boolean;
};

export type GalleryBlock =
  /** Una foto apaisada grande. `bleed` la lleva de borde a borde (solo fotos de 2000 px o mas). */
  | { type: 'wide'; image: string; alt: string; caption?: string; bleed?: boolean }
  /** Fila de fotos con el mismo alto: cada una ocupa el ancho que le da su proporcion. */
  | { type: 'row'; items: Shot[]; span: 'full' | 'wide' | 'narrow'; align?: 'left' | 'right'; caption?: string }
  /** Una foto sola, desplazada a un lado, con una nota opcional en el espacio libre. */
  | { type: 'solo'; image: string; alt: string; side: 'left' | 'right'; note?: string };

export type Project = {
  slug: string;
  number: string;
  title: string;
  /** Corte de lineas para titulares grandes (opcional; si falta se equilibra solo). */
  titleLines?: string[];
  category: string;
  /** null = dato pendiente: la ficha lo omite. */
  location: string | null;
  year: string | null;
  status: string | null;
  /** Opcionales: si el estudio no envio texto, la ficha no muestra el bloque de descripcion. */
  summary?: string;
  description?: string[];
  /** Datos extra de la ficha (p. ej. superficie), solo si figuran en el material del estudio. */
  facts?: [string, string][];
  cover: Media;
  gallery: GalleryBlock[];
  /** Antes y despues del proyecto (solo se muestra si hay items). */
  compare?: ComparePair[];
  /** Planos y documentacion (solo se muestra si hay items). */
  drawings?: { image: string; alt: string; caption: string; /** ocupa todo el ancho (planos apaisados) */ wide?: boolean }[];
  /** Contenido de ejemplo: muestra un aviso discreto mientras SITE.showProvisionalNotices sea true. */
  placeholder: boolean;
};

export const PROJECTS: Project[] = [
  {
    slug: 'local-authogar',
    number: '01',
    title: 'Local comercial Authogar',
    titleLines: ['Local', 'comercial', 'Authogar'],
    category: 'Diseño de interiores',
    location: 'Mar del Plata, Buenos Aires',
    year: '2025/26',
    status: 'Terminado',
    summary: 'Interiorismo de un local comercial en una nave de estructura metálica.',
    description: [
      'La nave tiene fachada vidriada. Un cielorraso oscuro con luminarias lineales y circulares ordena el recorrido y separa los sectores de tecnología, hogar y calzado. Muebles con terminaciones símil madera, islas de exhibición en gris grafito y zócalos iluminados componen el espacio, con el azul de marca en accesos y puntos de atención.',
    ],
    cover: {
      image: 'authogar-cover',
      alt: 'Eje principal del local: cielorraso oscuro con luminarias lineales y circulares, muros de televisores a la izquierda y el sector Santa Ola al fondo',
      position: '50% 86%',
    },
    gallery: [
      {
        type: 'wide',
        image: 'authogar-d09',
        alt: 'Acceso al local con un portal azul y el cartel Authogar; al fondo se ve el cielorraso con aros de luz',
      },
      {
        type: 'row',
        span: 'wide',
        align: 'left',
        items: [
          {
            image: 'authogar-d07',
            alt: 'Vista general del local con aros de luz blancos en el cielorraso, el sector de tecnología y el cartel Santa Ola al fondo',
          },
          {
            image: 'authogar-d11',
            alt: 'Muro de televisores sobre estantes de madera clara, bajo un cielorraso negro con luminarias lineales',
          },
        ],
      },
      {
        type: 'solo',
        image: 'authogar-d10',
        alt: 'Isla de exhibición de lavarropas en gris grafito con zócalo iluminado',
        side: 'right',
        note: 'Islas de exhibición en gris grafito con zócalo iluminado.',
      },
      {
        type: 'row',
        span: 'full',
        items: [
          {
            image: 'authogar-d08',
            alt: 'Islas de cocinas y heladeras, con plantas colgantes sobre el muro del fondo',
          },
          {
            image: 'authogar-d13',
            alt: 'Sector de cajas y créditos con el logo Authogar y una góndola de madera con parlantes en primer plano',
          },
          {
            image: 'authogar-d02',
            alt: 'Mostrador curvo blanco frente a un muro azul con estantes y el logo naranja de Santa Ola',
          },
        ],
      },
      {
        type: 'solo',
        image: 'authogar-d05',
        alt: 'Muro de calzado con estantes de rejilla negra retroiluminados en celeste',
        side: 'left',
        note: 'Muros de rejilla retroiluminados para el sector de calzado.',
      },
      {
        type: 'row',
        span: 'wide',
        align: 'right',
        items: [
          {
            image: 'authogar-d04',
            alt: 'Zona de zapatillas con muros de rejilla iluminados y bancos curvos de color ocre',
          },
          {
            image: 'authogar-d06',
            alt: 'Aros de luz blancos sobre el sector de indumentaria, con el cartel Santa Ola al fondo',
          },
          {
            image: 'authogar-d03',
            alt: 'El eje principal en vertical: estructura metálica negra a la vista, luminarias lineales y aros de luz que llevan al sector Santa Ola',
          },
        ],
      },
    ],
    compare: [
      {
        label: 'Vista general',
        before: {
          image: 'authogar-a02',
          alt: 'Antes: nave con estructura metálica, cubierta a la vista y fachada vidriada, con el solado sin terminar',
        },
        after: {
          image: 'authogar-d07',
          alt: 'Después: vista general del local equipado, con el cielorraso oscuro y los aros de luz',
        },
      },
      {
        label: 'Vista frontal',
        slider: true,
        before: {
          image: 'authogar-a04',
          alt: 'Antes: pórtico metálico y tabiques de placa de yeso en construcción frente al cerramiento vidriado',
        },
        after: {
          image: 'authogar-d06',
          alt: 'Después: aros de luz sobre el sector de indumentaria, con el cartel Santa Ola al fondo',
        },
      },
    ],
    placeholder: false,
  },
  {
    slug: 'oficinas-en-antiguo-deposito',
    number: '02',
    title: 'Proyecto Oficinas',
    titleLines: ['Proyecto', 'Oficinas'],
    category: 'Arquitectura',
    location: 'Mar del Plata, Buenos Aires',
    year: '2025/26',
    status: 'Terminado',
    summary: 'Reconversión de un antiguo depósito en oficinas de planta libre.',
    description: [
      'Una planta libre organizada por tabiques vidriados de perfilería negra. Cielorraso texturado de tono cálido con iluminación indirecta, estructura de hormigón a la vista y revestimientos de madera. Escalera, ascensor vidriado y piso de vidrio conectan los niveles y dejan pasar la luz.',
    ],
    cover: {
      image: 'oficinas-d08',
      alt: 'Planta libre de oficinas con cielorraso texturado de tono cálido, tabiques vidriados de perfilería negra y asientos tapizados en verde',
      position: '50% 58%',
    },
    gallery: [
      {
        type: 'solo',
        image: 'oficinas-d04',
        alt: 'Fachada exterior: volumen blanco con un cuerpo de carpinterías negras y vidrio, con volquetes en primer plano',
        side: 'right',
        note: 'Volumen blanco con un cuerpo de carpinterías negras y vidrio.',
      },
      {
        type: 'row',
        span: 'narrow',
        align: 'left',
        items: [
          {
            image: 'oficinas-d05',
            alt: 'Atrio con ascensor vidriado, escalera de acero y un banco curvo que recorre el piso, bajo luces esféricas',
          },
          {
            image: 'oficinas-d01',
            alt: 'Escalera con baranda negra junto a un piso de vidrio, bajo un cielorraso texturado con luz indirecta cálida',
          },
        ],
      },
      {
        type: 'solo',
        image: 'oficinas-d03',
        alt: 'Escalera con barandas de acero negro y pasamanos metálico',
        side: 'right',
        note: 'Escalera con barandas de acero negro y pasamanos metálico.',
      },
      {
        type: 'row',
        span: 'wide',
        align: 'right',
        items: [
          {
            image: 'oficinas-d02',
            alt: 'Planta con columnas de hormigón a la vista, puestos de trabajo de madera clara y sectores de descanso al fondo',
          },
          {
            image: 'oficinas-d06',
            alt: 'Puestos de trabajo frente a una ventana corrida, bajo un cielorraso con borde de luz cálida',
          },
        ],
      },
      {
        type: 'solo',
        image: 'oficinas-d07',
        alt: 'Sala de reuniones con mesa larga de piedra oscura, sillones color cuero y revestimiento de madera',
        side: 'left',
        note: 'Sala de reuniones con revestimiento de madera e iluminación indirecta.',
      },
    ],
    compare: [
      {
        label: 'Exterior',
        slider: true,
        before: {
          image: 'oficinas-a03',
          alt: 'Antes: muro exterior blanco y ciego, con volquetes y escombros en primer plano',
        },
        after: {
          image: 'oficinas-d04',
          alt: 'Después: volumen blanco con un cuerpo de carpinterías negras y vidrio',
        },
      },
      {
        label: 'Planta',
        before: {
          image: 'oficinas-a04',
          alt: 'Antes: nave de depósito con estanterías de mercadería y columnas blancas',
        },
        after: {
          image: 'oficinas-d02',
          alt: 'Después: planta con columnas de hormigón a la vista y puestos de trabajo',
        },
      },
      {
        label: 'Escalera',
        before: {
          image: 'oficinas-a01',
          alt: 'Antes: escalera del depósito con estructura de hormigón y baranda metálica gris',
        },
        after: {
          image: 'oficinas-d03',
          alt: 'Después: escalera con barandas de acero negro y pasamanos metálico',
        },
      },
    ],
    placeholder: false,
  },
  {
    // Fotografias de obra. Sin datos ni textos del estudio: la ubicacion sale del cartel de la pileta.
    slug: 'konke',
    number: '03',
    title: 'Konke',
    category: 'Diseño de interiores',
    location: 'Mar del Plata, Buenos Aires',
    year: null,
    status: null,
    cover: {
      image: 'konke-cover',
      alt: 'Terraza de noche con piso de mosaicos, jardín vertical y apliques de luz sobre listones de madera',
      position: '50% 62%',
    },
    gallery: [
      {
        type: 'row',
        span: 'full',
        items: [
          {
            image: 'konke-cover-p',
            alt: 'Fachada de noche: torre de habitaciones iluminadas sobre un basamento de piedra, con el cartel Konke y un piso de vidrio iluminado en azul',
          },
          {
            image: 'konke-03',
            alt: 'Pileta cubierta con el logo Konke Mar del Plata en el fondo y la ciudad de noche detrás del vidrio',
          },
          {
            image: 'konke-02',
            alt: 'Pileta interior con barandas de acero, jardín vertical y techo vidriado',
          },
        ],
      },
      {
        type: 'solo',
        image: 'konke-05',
        alt: 'Barra con banquetas tapizadas en verde agua, estantes de botellas y frente de piedra iluminado',
        side: 'left',
      },
      {
        type: 'row',
        span: 'wide',
        align: 'right',
        items: [
          {
            image: 'konke-04',
            alt: 'Cielorraso con anillos concéntricos iluminados en azul sobre un ambiente revestido en madera',
          },
          {
            image: 'konke-06',
            alt: 'Los mismos anillos del cielorraso iluminados en rojo y celeste',
          },
        ],
      },
      {
        type: 'row',
        span: 'narrow',
        align: 'left',
        items: [
          {
            image: 'konke-08',
            alt: 'Patio interior de varios pisos con balcones de acero y vidrio, una palmera y un jardín vertical',
          },
          {
            image: 'konke-09',
            alt: 'Sala de estar con sillón tapizado, mesas bajas de madera, revestimiento de madera y luz indirecta',
          },
        ],
      },
    ],
    placeholder: false,
  },
  {
    // Renders y datos tomados de la carpeta PDF del estudio ("Documentación técnica de proyecto").
    slug: 'bob-milanga',
    number: '04',
    title: 'Bob Milanga',
    titleLines: ['Bob', 'Milanga'],
    category: 'Diseño de interiores',
    location: 'Mar del Plata, Buenos Aires',
    year: '2026',
    status: null,
    facts: [
      ['Intervención', 'Reforma y ampliación'],
      ['Superficie', '223,25 m²'],
      ['Imágenes', 'Renders del proyecto'],
    ],
    summary: 'Reforma y ampliación que reinterpreta el clásico bodegón argentino con una mirada actual.',
    description: [
      'Bob Milanga ya tiene identidad: historia, códigos propios, humor y una estética que la gente reconoce como parte del lugar. La propuesta no busca transformarlo en otra cosa, sino llevar todo eso a una versión más potente, inmersiva y contemporánea, sin perder el alma de bodegón descontracturado.',
      'El ladrillo visto recuperado es el material protagonista, acompañado por hierro negro, madera oscura e iluminación cálida. Sobre la barra, una estructura metálica color champagne sostiene vegetación colgante e iluminación integrada.',
    ],
    cover: {
      image: 'bob-10',
      alt: 'Render de la fachada: muro revestido en tejas rojas con el cartel Bob Milanga, carpinterías negras de vidrio repartido y canteros con plantas en la vereda',
      position: '24% 50%',
    },
    gallery: [
      {
        type: 'wide',
        bleed: true,
        image: 'bob-50',
        alt: 'Render del salón: mesas negras con sillas de madera, piso de mosaico calcáreo y la barra de madera bajo una estructura con plantas colgantes',
      },
      {
        type: 'row',
        span: 'wide',
        align: 'left',
        items: [
          {
            image: 'bob-51',
            alt: 'Render del salón con muro de ladrillo visto, booth corrido tapizado en cuero y ventanales de vidrio repartido',
          },
          {
            image: 'bob-26',
            alt: 'Render de la fachada en escorzo, con el cartel circular suspendido sobre la vereda',
          },
        ],
      },
      {
        type: 'solo',
        image: 'bob-56',
        alt: 'Render de la barra con banquetas tapizadas, un cuadro iluminado y el muro de ladrillo visto',
        side: 'right',
        note: 'Barra con ménsula de hierro estilo colonial y banquetas tapizadas en cuero.',
      },
      {
        type: 'wide',
        image: 'bob-52',
        alt: 'Render del salón hacia el fondo, con una barra de apoyo sobre ménsulas de hierro y un televisor sobre el ladrillo visto',
      },
      {
        type: 'solo',
        image: 'bob-54',
        alt: 'Render del baño: dos bachas de piedra negra sobre mesada de madera, espejos con marco dorado y apliques de pared',
        side: 'left',
        note: 'Espejos y grifería vintage sobre bachas de piedra.',
      },
      {
        type: 'row',
        span: 'full',
        items: [
          {
            image: 'bob-53',
            alt: 'Render del mostrador con heladera exhibidora curva, la estructura con plantas colgantes y el acceso a la cocina',
          },
          {
            image: 'bob-55',
            alt: 'Render del baño con puerta de madera en arco y muros con pintura a la cal',
          },
          {
            image: 'bob-04',
            alt: 'Render frontal de la fachada con el portón negro y el acceso vidriado',
          },
        ],
      },
    ],
    drawings: [
      {
        image: 'bob-plano',
        alt: 'Plano de propuesta de la planta baja: salón, barra, cocina, depósitos, baños y estacionamiento',
        caption: 'Plano de propuesta · Planta baja',
        wide: true,
      },
      {
        image: 'bob-axo-salon',
        alt: 'Axonométrica del salón con ladrillo visto, booth corrido tapizado y piso de porcelanato en composición tipo mosaico',
        caption: 'Axonométrica hacia el salón',
      },
      {
        image: 'bob-axo-ingreso',
        alt: 'Axonométrica hacia el ingreso con carpinterías de vidrio repartido, la barra y la estructura metálica con vegetación',
        caption: 'Axonométrica hacia el ingreso',
      },
    ],
    placeholder: false,
  },
  {
    // Renders. Sin datos ni textos del estudio.
    slug: 'jbg',
    number: '05',
    title: 'JBG',
    category: 'Diseño de interiores',
    location: null,
    year: null,
    status: null,
    facts: [['Imágenes', 'Renders del proyecto']],
    cover: {
      image: 'jbg-01',
      alt: 'Render de una sala de reuniones con mesa larga de piedra oscura, sillas de cuero, cielorraso de listones de madera y tabiques vidriados negros',
      position: '15% 50%',
    },
    gallery: [
      {
        type: 'wide',
        image: 'jbg-06',
        alt: 'Render de un hall con canteros de hormigón con plantas, escalera con baranda negra y cielorraso de madera con luz perimetral',
      },
      {
        type: 'row',
        span: 'wide',
        align: 'right',
        items: [
          {
            image: 'jbg-02',
            alt: 'Render de la sala de reuniones vista desde la cabecera, con dos monitores sobre la mesa',
          },
          {
            image: 'jbg-04',
            alt: 'Render de un sector de estar con sillones de cuero, canteros con plantas y frentes vidriados',
          },
        ],
      },
      {
        type: 'solo',
        image: 'jbg-03',
        alt: 'Render de la recepción con el logo JBG en la pared, sillones de cuero tipo BKF y canteros con plantas',
        side: 'left',
      },
      {
        type: 'solo',
        image: 'jbg-05',
        alt: 'Render de un depósito con bombas y cañerías rojas contra incendio y estanterías con cajas',
        side: 'right',
      },
    ],
    placeholder: false,
  },
  {
    // Renders. Sin datos ni textos del estudio.
    slug: 'g55',
    number: '06',
    title: 'G55',
    category: 'Arquitectura',
    location: null,
    year: null,
    status: null,
    facts: [['Imágenes', 'Renders del proyecto']],
    cover: {
      image: 'g55-04',
      alt: 'Render de una casa de dos plantas con volúmenes curvos revestidos en madera sobre una planta baja vidriada, rodeada de vegetación',
      position: '55% 55%',
    },
    gallery: [
      {
        type: 'wide',
        image: 'g55-03',
        alt: 'Render de la casa desde el jardín, con la pileta, el deck y la planta alta revestida en madera',
      },
      {
        type: 'row',
        span: 'wide',
        align: 'left',
        items: [
          {
            image: 'g55-07',
            alt: 'Render del living con estufa suspendida, piso de vidrio sobre piedras y ventanales hacia el paisaje',
          },
          {
            image: 'g55-01',
            alt: 'Render de una escalera helicoidal negra bajo un cielorraso de listones de madera, con el comedor y el jardín detrás del vidrio',
          },
        ],
      },
      {
        type: 'solo',
        image: 'g55-06',
        alt: 'Render de una cava con muros de piedra, botellero en rombos, sillones de cuero y una ventana hacia la pileta',
        side: 'right',
      },
      {
        type: 'row',
        span: 'full',
        items: [
          {
            image: 'g55-05',
            alt: 'Render de la casa al atardecer con la pileta iluminada',
          },
          {
            image: 'g55-02',
            alt: 'Render de otra fachada de la casa, con muros de hormigón, ventanales y una cubierta verde',
          },
        ],
      },
    ],
    placeholder: false,
  },
  {
    // Renders, plano y textos tomados de la carpeta PDF del estudio ("Documentación técnica de proyecto").
    slug: 'vestuarios-kimberley',
    number: '07',
    title: 'Vestuarios Kimberley',
    titleLines: ['Vestuarios', 'Kimberley'],
    category: 'Diseño de interiores',
    location: 'Mar del Plata, Buenos Aires',
    year: '2026',
    status: 'Anteproyecto',
    facts: [['Imágenes', 'Renders del proyecto']],
    summary: 'Reorganización y puesta en valor de los vestuarios de básquet del club Kimberley.',
    description: [
      'El anteproyecto mejora las condiciones de habitabilidad de un vestuario existente, optimiza la distribución y el aprovechamiento del espacio y lo ordena según los usos actuales, para deportistas hombres y mujeres.',
      'El verde institucional del club es el color principal y se combina con materiales y tonos complementarios. Los recursos gráficos y los materiales ligados a la identidad de Kimberley buscan un ambiente que represente la actividad deportiva y genere sentido de pertenencia.',
    ],
    cover: {
      image: 'kim-08',
      alt: 'Render del hall de ingreso: muros verdes con frases, una vitrina de madera con trofeos y el escudo del club',
      position: '34% 50%',
    },
    gallery: [
      {
        type: 'wide',
        bleed: true,
        image: 'kim-05',
        alt: 'Render del sector de lavatorios con mesada de madera, espejo retroiluminado y muros de azulejos verdes',
      },
      {
        type: 'row',
        span: 'wide',
        align: 'left',
        items: [
          {
            image: 'kim-04',
            alt: 'Render del vestuario con jugadores sentados en el banco de madera, percheros y cuadros de básquet',
          },
          {
            image: 'kim-06',
            alt: 'Render de las duchas con columnas de acero negro y zócalo claro',
          },
        ],
      },
      {
        type: 'solo',
        image: 'kim-07',
        alt: 'Render del vestuario con bancos de madera a ambos lados, muros de azulejos verdes y el escudo iluminado al fondo',
        side: 'right',
        note: 'El verde institucional del club como color principal.',
      },
    ],
    drawings: [
      {
        image: 'kim-plano',
        alt: 'Plano del anteproyecto con vestuarios, duchas, sanitarios y vestidores',
        caption: 'Plano anteproyecto · Propuesta de intervención',
      },
    ],
    placeholder: false,
  },
];

export function findProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function nextProject(slug: string): Project {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i + 1) % PROJECTS.length];
}

export function prevProject(slug: string): Project {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
}

/**
 * Todas las imagenes de la ficha en el orden en que aparecen (portada, galeria, planos), sin repetir.
 * Es la secuencia que recorre el visor.
 */
export function projectShots(p: Project): Shot[] {
  const out: Shot[] = [];
  const seen = new Set<string>();
  const add = (s: Shot) => {
    if (seen.has(s.image)) return;
    seen.add(s.image);
    out.push({ image: s.image, alt: s.alt });
  };
  add(p.cover);
  for (const b of p.gallery) {
    if (b.type === 'row') b.items.forEach(add);
    else add(b);
  }
  p.drawings?.forEach(add);
  return out;
}

export const PROJECT_CATEGORIES = Array.from(new Set(PROJECTS.map((p) => p.category)));
