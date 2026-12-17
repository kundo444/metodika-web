/**
 * Datos que el script de build necesita (rutas a prerenderizar, SEO, srcset).
 * Se importa solo desde scripts/build.mjs: no forma parte del bundle del navegador.
 */
import { PROJECTS } from './data/projects';
import { hasImage, heroSizes, srcSet } from './data/images';
import { matchRoute, type Match } from './router/routes';
import { absoluteUrl, metaFor, organizationJsonLd } from './seo';

export { absoluteUrl, metaFor, organizationJsonLd };
export { hasImage, heroSizes };
export const PROJECT_LIST = PROJECTS;

export interface BuildRoute {
  path: string;
  match: Match;
}

export const routes: BuildRoute[] = [
  '/',
  '/proyectos',
  ...PROJECTS.map((p) => `/proyectos/${p.slug}`),
  '/404',
].map((path) => ({ path, match: matchRoute(path) }));

/** srcset con la base de publicación (se inyecta con `define` en el build). */
export function imageSrcSet(id: string, ext: 'avif' | 'webp', _base?: string): string {
  return srcSet(id, ext);
}
