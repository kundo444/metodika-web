/**
 * Datos globales del sitio. Todo lo que figura aca proviene del cliente
 * (email, direccion, redes). Para cambiar un dato, editarlo solo en este archivo.
 */
export const SITE = {
  name: 'Proyecto METODIKA Arquitectos',
  shortName: 'METODIKA',
  /** Dominio final de publicacion (se usa en canonical, Open Graph y sitemap). AJUSTAR. */
  url: typeof __SITE_URL__ !== 'undefined' ? __SITE_URL__ : 'https://proyectometodika.com',
  locale: 'es_AR',
  email: 'info@proyectometodika.com',
  whatsapp: { display: '+54 9 2236 84-4502', phone: '+5492236844502', url: 'https://wa.me/5492236844502' },
  address: {
    street: 'Güemes 2476',
    city: 'Mar del Plata',
    region: 'Buenos Aires',
    country: 'Argentina',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=G%C3%BCemes%202476%2C%20Mar%20del%20Plata%2C%20Argentina',
  },
  social: {
    instagram: { handle: '@proyecto.metodika', url: 'https://www.instagram.com/proyecto.metodika/' },
    linkedin: { label: 'LinkedIn', url: 'https://www.linkedin.com/in/proyecto-metodika-00671b386' },
  },
  /** Coordenadas aproximadas de Mar del Plata (dato geografico, no del estudio). */
  geo: '38°00′ S · 57°33′ O',
  /**
   * Mientras existan contenidos provisorios (proyectos de ejemplo, textos a validar)
   * se muestran avisos discretos. Poner en false al publicar con contenido definitivo.
   */
  showProvisionalNotices: true,
} as const;

export const NAV = [
  { id: 'proyectos', label: 'Proyectos', to: '/proyectos' },
  { id: 'estudio', label: 'Estudio', to: '/#estudio' },
  { id: 'servicios', label: 'Servicios', to: '/#servicios' },
  { id: 'contacto', label: 'Contacto', to: '/#contacto' },
] as const;
