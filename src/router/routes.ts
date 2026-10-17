import { findProject } from '../data/projects';

export type RouteName = 'home' | 'projects' | 'project' | 'notfound';
export interface Match {
  name: RouteName;
  params: Record<string, string>;
}

export const ROUTER_MODE: 'history' | 'hash' = typeof __ROUTER_MODE__ !== 'undefined' ? __ROUTER_MODE__ : 'history';

/** Normaliza una ruta: sin barra final (salvo "/"), sin query ni hash. */
export function normalizePath(p: string): string {
  let path = p.split('#')[0].split('?')[0] || '/';
  if (!path.startsWith('/')) path = '/' + path;
  if (path.length > 1) path = path.replace(/\/+$/, '');
  try {
    path = decodeURI(path);
  } catch {
    /* noop */
  }
  return path || '/';
}

export function matchRoute(path: string): Match {
  const p = normalizePath(path);
  if (p === '/') return { name: 'home', params: {} };
  if (p === '/proyectos') return { name: 'projects', params: {} };
  const m = p.match(/^\/proyectos\/([a-z0-9-]+)$/);
  if (m && findProject(m[1])) return { name: 'project', params: { slug: m[1] } };
  return { name: 'notfound', params: {} };
}

/** Divide "/ruta#ancla" en { path, anchor }. */
export function splitTo(to: string): { path: string; anchor: string } {
  const [pathPart, hash = ''] = to.split('#');
  return { path: normalizePath(pathPart || '/'), anchor: hash };
}

/** href real para <a>. En modo hash se codifica como "#/ruta@ancla". */
export function hrefFor(to: string): string {
  if (ROUTER_MODE === 'hash') {
    const { path, anchor } = splitTo(to);
    return `#${path}${anchor ? '@' + anchor : ''}`;
  }
  return to;
}

export function readLocation(): { path: string; anchor: string } {
  if (typeof window === 'undefined') return { path: '/', anchor: '' };
  if (ROUTER_MODE === 'hash') {
    const raw = window.location.hash.replace(/^#/, '') || '/';
    const [p, a = ''] = raw.split('@');
    return { path: normalizePath(p), anchor: a };
  }
  return { path: normalizePath(window.location.pathname), anchor: window.location.hash.replace(/^#/, '') };
}

export function projectPath(slug: string): string {
  return `/proyectos/${slug}`;
}
