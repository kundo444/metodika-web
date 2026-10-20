/**
 * PORTFOLIO. Separado de la presentacion para poder agregar o reemplazar proyectos
 * sin tocar componentes (y para conectarlo a un CMS mas adelante).
 *
 * Authogar y Proyecto Oficinas usan fotografias reales enviadas por el estudio; ubicacion, año y estado
 * fueron confirmados por el estudio. Konke usa fotografias; Bob Milanga, JBG, G55 y Vestuarios Kimberley,
 * renders. En estos cinco solo se cargaron los datos que figuran en el material recibido (los PDF de
 * Bob Milanga y Kimberley); lo que falta queda en null y la ficha muestra "A definir" (ver CONTENT.md).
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
  /** Opcionales: si el estudio no envio texto, la ficha no muestra el bloque de descripcion. */
  summary?: string;
  description?: string[];
  /** Datos extra de la ficha (p. ej. superficie), solo si figuran en el material del estudio. */
  facts?: [string, string][];
  cover: Media;
  /** Imagen secundaria usada en la secuencia del home. */
  detail: Media;
  gallery: GalleryBlock[];
  /** Antes y despues del proyecto (solo se muestra si hay items). */
  compare?: ComparePair[];
  /** Planos y documentacion (solo se muestra si hay items). */
  drawings?: { image: string; alt: string; caption: string; /** ocupa todo el ancho (planos apaisados) */ wide?: boolean }[];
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
      // escritorio: terraza; celular y tablet vertical: konke-cover-p (fachada)
      image: 'konke-cover',
      alt: 'Terraza de noche con piso de mosaicos, jardín vertical y apliques de luz sobre listones de madera',
      position: '50% 62%',
    },
    detail: {
      image: 'konke-05',
      alt: 'Barra con banquetas tapizadas en verde agua, estantes de botellas y frente de piedra iluminado',
    },
    gallery: [
      {
        type: 'pair',
        a: {
          image: 'konke-cover-p',
          alt: 'Fachada de noche: torre de habitaciones iluminadas sobre un basamento de piedra, con el cartel Konke y un piso de vidrio iluminado en azul',
          ratio: '4 / 5',
        },
        b: {
          image: 'konke-03',
          alt: 'Pileta cubierta con el logo Konke Mar del Plata en el fondo y la ciudad de noche detrás del vidrio',
          ratio: '3 / 4',
        },
      },
      {
        type: 'offset',
        image: 'konke-02',
        alt: 'Pileta interior con barandas de acero, jardín vertical y techo vidriado',
        ratio: '4 / 5',
        side: 'right',
      },
      {
        type: 'pair',
        flip: true,
        a: {
          image: 'konke-04',
          alt: 'Cielorraso con anillos concéntricos iluminados en azul sobre un ambiente revestido en madera',
          ratio: '4 / 5',
        },
        b: {
          image: 'konke-06',
          alt: 'Los mismos anillos del cielorraso iluminados en rojo y celeste',
          ratio: '3 / 4',
        },
      },
      {
        type: 'offset',
        image: 'konke-05',
        alt: 'Barra con banquetas tapizadas en verde agua, estantes de botellas y frente de piedra iluminado',
        side: 'left',
      },
      {
        type: 'pair',
        a: {
          image: 'konke-08',
          alt: 'Patio interior de varios pisos con balcones de acero y vidrio, una palmera y un jardín vertical',
          ratio: '3 / 4',
        },
        b: {
          image: 'konke-09',
          alt: 'Sala de estar con sillón tapizado, mesas bajas de madera, revestimiento de madera y luz indirecta',
          ratio: '3 / 4',
        },
      },
    ],
    placeholder: false,
    layout: 'frame',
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
    detail: {
      image: 'bob-50',
      alt: 'Render del salón: mesas negras con sillas de madera, piso de mosaico calcáreo y la barra bajo una estructura con plantas colgantes',
    },
    gallery: [
      {
        type: 'full',
        image: 'bob-50',
        alt: 'Render del salón: mesas negras con sillas de madera, piso de mosaico calcáreo y la barra de madera bajo una estructura con plantas colgantes',
        ratio: '16 / 9',
      },
      {
        type: 'pair',
        a: {
          image: 'bob-51',
          alt: 'Render del salón con muro de ladrillo visto, booth corrido tapizado en cuero y ventanales de vidrio repartido',
          ratio: '4 / 3',
        },
        b: {
          image: 'bob-52',
          alt: 'Render del salón hacia el fondo, con una barra de apoyo sobre ménsulas de hierro y un televisor sobre el ladrillo visto',
          ratio: '1 / 1',
        },
      },
      {
        type: 'offset',
        image: 'bob-56',
        alt: 'Render de la barra con banquetas tapizadas, un cuadro iluminado y el muro de ladrillo visto',
        ratio: '4 / 3',
        side: 'right',
        note: 'Barra con ménsula de hierro estilo colonial y banquetas tapizadas en cuero.',
      },
      {
        type: 'pair',
        flip: true,
        a: {
          image: 'bob-53',
          alt: 'Render del mostrador con heladera exhibidora curva, la estructura con plantas colgantes y el acceso a la cocina',
          ratio: '4 / 3',
        },
        b: {
          image: 'bob-26',
          alt: 'Render de la fachada en escorzo, con el cartel circular suspendido sobre la vereda',
          ratio: '1 / 1',
        },
      },
      {
        type: 'offset',
        image: 'bob-54',
        alt: 'Render del baño: dos bachas de piedra negra sobre mesada de madera, espejos con marco dorado y apliques de pared',
        ratio: '4 / 3',
        side: 'left',
        note: 'Espejos y grifería vintage sobre bachas de piedra.',
      },
      {
        type: 'pair',
        a: {
          image: 'bob-55',
          alt: 'Render del baño con puerta de madera en arco y muros con pintura a la cal',
          ratio: '4 / 3',
        },
        b: {
          image: 'bob-04',
          alt: 'Render frontal de la fachada con el portón negro y el acceso vidriado',
          ratio: '4 / 3',
        },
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
    layout: 'bleed',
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
    detail: {
      image: 'jbg-03',
      alt: 'Render de la recepción con el logo JBG en la pared, sillones de cuero tipo BKF y canteros con plantas',
    },
    gallery: [
      {
        type: 'full',
        image: 'jbg-06',
        alt: 'Render de un hall con canteros de hormigón con plantas, escalera con baranda negra y cielorraso de madera con luz perimetral',
        ratio: '16 / 9',
      },
      {
        type: 'pair',
        a: {
          image: 'jbg-02',
          alt: 'Render de la sala de reuniones vista desde la cabecera, con dos monitores sobre la mesa',
          ratio: '4 / 3',
        },
        b: {
          image: 'jbg-04',
          alt: 'Render de un sector de estar con sillones de cuero, canteros con plantas y frentes vidriados',
          ratio: '1 / 1',
        },
      },
      {
        type: 'offset',
        image: 'jbg-03',
        alt: 'Render de la recepción con el logo JBG en la pared, sillones de cuero tipo BKF y canteros con plantas',
        ratio: '4 / 3',
        side: 'right',
      },
      {
        type: 'offset',
        image: 'jbg-05',
        alt: 'Render de un depósito con bombas y cañerías rojas contra incendio y estanterías con cajas',
        ratio: '16 / 9',
        side: 'left',
      },
    ],
    placeholder: false,
    layout: 'frame',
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
    detail: {
      image: 'g55-01',
      alt: 'Render de una escalera helicoidal negra bajo un cielorraso de listones de madera, con el comedor y el jardín detrás del vidrio',
    },
    gallery: [
      {
        type: 'full',
        image: 'g55-03',
        alt: 'Render de la casa desde el jardín, con la pileta, el deck y la planta alta revestida en madera',
        ratio: '16 / 9',
      },
      {
        type: 'pair',
        a: {
          image: 'g55-07',
          alt: 'Render del living con estufa suspendida, piso de vidrio sobre piedras y ventanales hacia el paisaje',
          ratio: '4 / 3',
        },
        b: {
          image: 'g55-01',
          alt: 'Render de una escalera helicoidal negra bajo un cielorraso de listones de madera',
          ratio: '4 / 5',
        },
      },
      {
        type: 'offset',
        image: 'g55-06',
        alt: 'Render de una cava con muros de piedra, botellero en rombos, sillones de cuero y una ventana hacia la pileta',
        ratio: '4 / 3',
        side: 'right',
      },
      {
        type: 'pair',
        flip: true,
        a: {
          image: 'g55-05',
          alt: 'Render de la casa al atardecer con la pileta iluminada',
          ratio: '4 / 3',
        },
        b: {
          image: 'g55-02',
          alt: 'Render de otra fachada de la casa, con muros de hormigón, ventanales y una cubierta verde',
          ratio: '1 / 1',
        },
      },
    ],
    placeholder: false,
    layout: 'bleed',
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
    detail: {
      image: 'kim-07',
      alt: 'Render del vestuario con bancos de madera a ambos lados, muros de azulejos verdes y el escudo iluminado al fondo',
    },
    gallery: [
      {
        type: 'full',
        image: 'kim-05',
        alt: 'Render del sector de lavatorios con mesada de madera, espejo retroiluminado y muros de azulejos verdes',
        ratio: '16 / 9',
      },
      {
        type: 'pair',
        a: {
          image: 'kim-04',
          alt: 'Render del vestuario con jugadores sentados en el banco de madera, percheros y cuadros de básquet',
          ratio: '4 / 3',
        },
        b: {
          image: 'kim-06',
          alt: 'Render de las duchas con columnas de acero negro y zócalo claro',
          ratio: '1 / 1',
        },
      },
      {
        type: 'offset',
        image: 'kim-07',
        alt: 'Render del vestuario con bancos de madera a ambos lados, muros de azulejos verdes y el escudo iluminado al fondo',
        ratio: '16 / 9',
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
