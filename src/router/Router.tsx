import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { prefersReducedMotion, scrollToId } from '../motion/engine';
import { hrefFor, matchRoute, normalizePath, readLocation, ROUTER_MODE, splitTo, type Match } from './routes';

type Phase = 'idle' | 'in' | 'out';

interface RouterCtx {
  path: string;
  anchor: string;
  match: Match;
  phase: Phase;
  label: string;
  navigate: (to: string, opts?: { label?: string; replace?: boolean; instant?: boolean }) => void;
}

const Ctx = createContext<RouterCtx | null>(null);

export function useRouter(): RouterCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useRouter fuera de <RouterProvider>');
  return c;
}

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const COVER_MS = 640;
const REVEAL_MS = 760;

export function RouterProvider({ url, children }: { url?: string; children: ReactNode }) {
  const [loc, setLoc] = useState(() => {
    if (typeof window === 'undefined') {
      const { path, anchor } = splitTo(url || '/');
      return { path, anchor };
    }
    if (ROUTER_MODE === 'hash') return readLocation();
    return readLocation();
  });
  const [phase, setPhase] = useState<Phase>('idle');
  const [label, setLabel] = useState('');
  const locRef = useRef(loc);
  locRef.current = loc;
  const busy = useRef(false);
  const scrollMem = useRef<Record<string, number>>({});
  const pendingScroll = useRef<{ kind: 'top' | 'anchor' | 'restore'; anchor?: string; y?: number } | null>(null);

  const match = useMemo(() => matchRoute(loc.path), [loc.path]);

  const writeUrl = useCallback((path: string, anchor: string, replace: boolean) => {
    const target = ROUTER_MODE === 'hash' ? hrefFor(path + (anchor ? '#' + anchor : '')) : path + (anchor ? '#' + anchor : '');
    const fn = replace ? 'replaceState' : 'pushState';
    try {
      window.history[fn]({ k: Date.now() }, '', target);
    } catch {
      /* algunos entornos (file://) no permiten history */
      if (ROUTER_MODE === 'hash') window.location.hash = target;
    }
  }, []);

  const commit = useCallback(
    (path: string, anchor: string, replace: boolean) => {
      scrollMem.current[locRef.current.path] = window.scrollY;
      writeUrl(path, anchor, replace);
      pendingScroll.current = anchor ? { kind: 'anchor', anchor } : { kind: 'top' };
      setLoc({ path, anchor });
    },
    [writeUrl],
  );

  const navigate = useCallback<RouterCtx['navigate']>(
    (to, opts = {}) => {
      if (busy.current) return;
      const { path, anchor } = splitTo(to);
      const cur = locRef.current;

      // Mismo documento: solo desplazamiento
      if (path === cur.path) {
        if (anchor) {
          writeUrl(path, anchor, false);
          scrollToId(anchor, true);
        } else {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
        }
        return;
      }

      const reduced = prefersReducedMotion();
      if (reduced || opts.instant) {
        commit(path, anchor, !!opts.replace);
        return;
      }
      busy.current = true;
      // A partir de la primera navegacion interna, las secuencias de entrada esperan a la cortina.
      document.documentElement.dataset.nav = '1';
      setLabel(opts.label || '');
      setPhase('in');
      window.setTimeout(() => {
        commit(path, anchor, !!opts.replace);
        setPhase('out');
        window.setTimeout(() => {
          setPhase('idle');
          busy.current = false;
        }, REVEAL_MS);
      }, COVER_MS);
    },
    [commit, writeUrl],
  );

  // Botones atras/adelante
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const onPop = () => {
      const next = readLocation();
      const prevPath = locRef.current.path;
      scrollMem.current[prevPath] = window.scrollY;
      pendingScroll.current =
        next.path !== prevPath
          ? { kind: 'restore', y: scrollMem.current[next.path] ?? 0, anchor: next.anchor }
          : next.anchor
            ? { kind: 'anchor', anchor: next.anchor }
            : null;
      setLoc(next);
    };
    window.addEventListener('popstate', onPop);
    if (ROUTER_MODE === 'hash') window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if (ROUTER_MODE === 'hash') window.removeEventListener('hashchange', onPop);
    };
  }, []);

  // Aplicar el desplazamiento pendiente despues de pintar la nueva ruta
  useIsoLayoutEffect(() => {
    const ps = pendingScroll.current;
    if (!ps) return;
    pendingScroll.current = null;
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    if (ps.kind === 'top') {
      window.scrollTo(0, 0);
    } else if (ps.kind === 'restore') {
      if (ps.anchor) {
        if (!scrollToId(ps.anchor, false)) window.scrollTo(0, ps.y ?? 0);
      } else window.scrollTo(0, ps.y ?? 0);
    } else if (ps.kind === 'anchor' && ps.anchor) {
      // Esperar un frame a que el DOM de la nueva ruta tenga layout
      requestAnimationFrame(() => {
        if (!scrollToId(ps.anchor!, false)) window.scrollTo(0, 0);
      });
    }
    html.style.scrollBehavior = prev;
  }, [loc.path, loc.anchor]);

  // Ancla inicial (carga directa con #ancla)
  useEffect(() => {
    if (loc.anchor) {
      const t = window.setTimeout(() => scrollToId(loc.anchor, false), 120);
      return () => window.clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo<RouterCtx>(
    () => ({ path: normalizePath(loc.path), anchor: loc.anchor, match, phase, label, navigate }),
    [loc.path, loc.anchor, match, phase, label, navigate],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/* ------------------------------------------------------------------ */

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
  /** Texto que se muestra en la cortina de transicion */
  label?: string;
  onNavigate?: () => void;
};

export function Link({ to, label, onNavigate, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== '_self') return;
    e.preventDefault();
    onNavigate?.();
    navigate(to, { label });
  };
  return (
    <a href={hrefFor(to)} onClick={handle} {...rest}>
      {children}
    </a>
  );
}
