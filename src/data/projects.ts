/**
 * PORTFOLIO. Separado de la presentacion para poder agregar o reemplazar proyectos
 * sin tocar componentes (y para conectarlo a un CMS mas adelante).
 *
 * Los dos proyectos cargados (Local comercial Authogar y Oficinas en antiguo deposito) usan
 * fotografias reales enviadas por el estudio. Ubicacion, año y estado fueron confirmados por el
 * estudio. Textos y titulos son una PROPUESTA editorial a validar (ver CONTENT.md).
 * Para agregar un proyecto: copiar un objeto, cambiar `slug`, textos e imagenes
 * (ver README.md > "Como cargar proyectos").
 */

export type Media = { image: string; alt: string; position?: string; ratio?: string };

/** Par "antes / despues" (se muestra lado a lado, con las dos fotos recortadas a la misma proporcion). */
export type ComparePair = {
  before: { image: string; alt: string; position?: string };
  after: { image: string; alt: string; position?: string };
  ratio?: string;
  label?: string;
};

export type GalleryBlock =
  /** Imagen a ancho completo. */
  | { type: 'full'; image: string; alt: string; ratio?: string; caption?: string; position?: string }
  /** Dos imagenes de distinto tamaño. */
  | {
      type: 'pair';
      a: { image: string; alt: string; ratio?: string };
      b: { image: string; alt: string; ratio?: string };
      caption?: string;
      flip?: boolean;
    }
  /** Una imagen desplazada con texto en el espacio libre. */
  | { type: 'offset'; image: string; alt: string; ratio?: string; side: 'left' | 'right'; note?: string };

export type Project = {
  slug: string;
  number: string;
  title: string;
  /** Corte de lineas para titulares grandes (opcional; si falta se equilibra solo). */
  titleLines?: string[];
  category: string;
  /** null = dato pendiente: la ficha muestra "A definir". */
  location: string | null;
  year: string | null;
  status: string | null;
  summary: string;
  description: string[];
  cover: Media;
  /** Imagen secundaria usada en la secuencia del home. */
  detail: Media;
  gallery: GalleryBlock[];
  /** Antes y despues del proyecto (solo se muestra si hay items). */
  compare?: ComparePair[];
  /** Planos y documentacion (solo se muestra si hay items). */
  drawings?: { image: string; alt: string; caption: string }[];
  /** Contenido de ejemplo: muestra un aviso discreto mientras SITE.showProvisionalNotices sea true. */
  placeholder: boolean;
  /** Variante de composicion en el home. */
  layout: 'bleed' | 'frame';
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
      // escritorio: foto horizontal de alta resolucion; celular y tablet vertical: authogar-cover-p (= authogar-d03)
      image: 'authogar-cover',
      alt: 'Eje principal del local: cielorraso oscuro con luminarias lineales y circulares, muros de televisores a la izquierda y el sector Santa Ola al fondo',
      position: '50% 86%',
    },
    detail: {
      image: 'authogar-d02',
      alt: 'Mostrador curvo blanco frente a un muro azul con estantes y el logo naranja de Santa Ola',
    },
    gallery: [
      {
        type: 'full',
        image: 'authogar-d09',
        alt: 'Acceso al local con un portal azul y el cartel Authogar; al fondo se ve el cielorraso con aros de luz',
        ratio: '16 / 9',
      },
      {
        type: 'pair',
        a: {
          image: 'authogar-d07',
          alt: 'Vista general del local con aros de luz blancos en el cielorraso, el sector de tecnología y el cartel Santa Ola al fondo',
          ratio: '4 / 5',
        },
        b: {
          image: 'authogar-d11',
          alt: 'Muro de televisores sobre estantes de madera clara, bajo un cielorraso negro con luminarias lineales',
          ratio: '3 / 4',
        },
      },
      {
        type: 'offset',
        image: 'authogar-d10',
        alt: 'Isla de exhibición de lavarropas en gris grafito con zócalo iluminado',
        ratio: '4 / 5',
        side: 'right',
        note: 'Islas de exhibición en gris grafito con zócalo iluminado.',
      },
      {
        type: 'pair',
        flip: true,
        a: {
          image: 'authogar-d08',
          alt: 'Islas de cocinas y heladeras, con plantas colgantes sobre el muro del fondo',
          ratio: '4 / 5',
        },
        b: {
          image: 'authogar-d13',
          alt: 'Sector de cajas y créditos con el logo Authogar y una góndola de madera con parlantes en primer plano',
          ratio: '3 / 4',
        },
      },
      {
        type: 'offset',
        image: 'authogar-d05',
        alt: 'Muro de calzado con estantes de rejilla negra retroiluminados en celeste',
        ratio: '4 / 5',
        side: 'left',
        note: 'Muros de rejilla retroiluminados para el sector de calzado.',
      },
      {
        type: 'pair',
        a: {
          image: 'authogar-d04',
          alt: 'Zona de zapatillas con muros de rejilla iluminados y bancos curvos de color ocre',
          ratio: '4 / 5',
        },
        b: {
          image: 'authogar-d06',
          alt: 'Aros de luz blancos sobre el sector de indumentaria, con el cartel Santa Ola al fondo',
          ratio: '3 / 4',
        },
      },
    ],
    compare: [
      {
        label: 'Vista general',
        ratio: '3 / 4',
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
        ratio: '3 / 4',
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
    layout: 'bleed',
  },
  {
    slug: 'oficinas-en-antiguo-deposito',
    number: '02',
    title: 'Oficinas en antiguo depósito',
    titleLines: ['Oficinas', 'en antiguo', 'depósito'],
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
    detail: {
      image: 'oficinas-d06',
      alt: 'Puestos de trabajo frente a una ventana corrida, bajo un cielorraso con borde de luz cálida',
      ratio: '16 / 9',
      position: '50% 68%',
    },
    gallery: [
      {
        type: 'offset',
        image: 'oficinas-d04',
        alt: 'Fachada exterior: volumen blanco con un cuerpo de carpinterías negras y vidrio, con volquetes en primer plano',
        ratio: '4 / 3',
        side: 'right',
        note: 'Volumen blanco con un cuerpo de carpinterías negras y vidrio.',
      },
      {
        type: 'pair',
        a: {
          image: 'oficinas-d05',
          alt: 'Atrio con ascensor vidriado, escalera de acero y un banco curvo que recorre el piso, bajo luces esféricas',
          ratio: '4 / 5',
        },
        b: {
          image: 'oficinas-d01',
          alt: 'Escalera con baranda negra junto a un piso de vidrio, bajo un cielorraso texturado con luz indirecta cálida',
          ratio: '3 / 4',
        },
      },
      {
        type: 'offset',
        image: 'oficinas-d03',
        alt: 'Escalera con barandas de acero negro y pasamanos metálico',
        ratio: '4 / 5',
        side: 'left',
        note: 'Escalera con barandas de acero negro y pasamanos metálico.',
      },
      {
        type: 'pair',
        flip: true,
        a: {
          image: 'oficinas-d02',
          alt: 'Planta con columnas de hormigón a la vista, puestos de trabajo de madera clara y sectores de descanso al fondo',
          ratio: '4 / 5',
        },
        b: {
          image: 'oficinas-d06',
          alt: 'Puestos de trabajo frente a una ventana corrida, bajo un cielorraso con borde de luz cálida',
          ratio: '3 / 4',
        },
      },
      {
        type: 'offset',
        image: 'oficinas-d07',
        alt: 'Sala de reuniones con mesa larga de piedra oscura, sillones color cuero y revestimiento de madera',
        ratio: '4 / 5',
        side: 'right',
        note: 'Sala de reuniones con revestimiento de madera e iluminación indirecta.',
      },
    ],
    compare: [
      {
        label: 'Exterior',
        ratio: '4 / 3',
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
        ratio: '3 / 4',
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
        ratio: '3 / 4',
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
    layout: 'frame',
  },
];

export function findProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function nextProject(slug: string): Project {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(i + 1) % PROJECTS.length];
}

export const PROJECT_CATEGORIES = Array.from(new Set(PROJECTS.map((p) => p.category)));
