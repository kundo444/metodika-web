import { SITE } from './data/site';
import { findProject } from './data/projects';
import type { Match } from './router/routes';

export interface PageMeta {
  title: string;
  description: string;
  /** Ruta canonica ("/proyectos/x") */
  path: string;
  /** Imagen Open Graph (ruta publica) */
  image: string;
  noindex?: boolean;
}

const BRAND = 'METODIKA Arquitectos';
const HOME_DESC =
  'Proyecto METODIKA Arquitectos es un estudio de arquitectura de Mar del Plata, Argentina. Arquitectura con método: del lugar y la materia a la obra terminada.';

export function metaFor(m: Match): PageMeta {
  if (m.name === 'home') {
    return {
      title: 'Proyecto METODIKA Arquitectos | Estudio de arquitectura en Mar del Plata',
      description: HOME_DESC,
      path: '/',
      image: '/og-image.jpg',
    };
  }
  if (m.name === 'projects') {
    return {
      title: `Proyectos | ${BRAND}`,
      description: 'Portfolio de Proyecto METODIKA Arquitectos: obras y proyectos de arquitectura en Mar del Plata y la región.',
      path: '/proyectos',
      image: '/og-image.jpg',
    };
  }
  if (m.name === 'project') {
    const p = findProject(m.params.slug)!;
    return {
      title: `${p.title} | Proyectos | ${BRAND}`,
      description: `${(p.summary ?? `${p.title}, ${p.category.toLowerCase()} por ${SITE.name}`).replace(/\.$/, '')}.${p.location ? ` ${p.location}${p.year ? `, ${p.year}` : ''}.` : ''}`,
      path: `/proyectos/${p.slug}`,
      image: p.placeholder ? '/og-image.jpg' : `/og-${p.slug}.jpg`,
      // Los proyectos de ejemplo no deben indexarse.
      noindex: p.placeholder,
    };
  }
  return {
    title: `Página no encontrada | ${BRAND}`,
    description: 'La página que buscás no existe o cambió de lugar.',
    path: '/404',
    image: '/og-image.jpg',
    noindex: true,
  };
}

export function absoluteUrl(path: string): string {
  return SITE.url.replace(/\/$/, '') + (path === '/' ? '/' : path);
}

/** Datos estructurados de la organizacion (solo datos reales provistos por el estudio). */
export function organizationJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: SITE.name,
    url: absoluteUrl('/'),
    email: SITE.email,
    telephone: SITE.whatsapp.phone,
    logo: absoluteUrl('/icon-512.png'),
    image: absoluteUrl('/og-image.jpg'),
    description: HOME_DESC,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      addressRegion: SITE.address.region,
      addressCountry: 'AR',
    },
    sameAs: [SITE.social.instagram.url, SITE.social.linkedin.url],
  };
}

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

/** Actualiza titulo y metadatos al navegar del lado del cliente. */
export function applyMeta(meta: PageMeta, hashMode = false) {
  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('name', 'robots', meta.noindex ? 'noindex, follow' : 'index, follow');
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  if (!hashMode) {
    setMeta('property', 'og:url', absoluteUrl(meta.path));
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = absoluteUrl(meta.path);
  }
}
