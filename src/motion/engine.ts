/**
 * Motor de movimiento nativo (sin dependencias).
 *
 * Principios:
 *  - Scroll nativo siempre: no se intercepta ni se "secuestra" el desplazamiento.
 *  - Un único listener de scroll + un único bucle rAF para todo el sitio.
 *  - Lecturas de layout primero, escrituras después (sin thrash).
 *  - Solo se animan `transform`, `opacity` y `clip-path`.
 *  - Todo el contenido existe y es accesible en el DOM; el movimiento es una capa.
 *
 * Primitivas (se activan por atributos data-*, ver styles/motion.css):
 *  - [data-rv]        revelado al entrar en pantalla (añade .is-in)
 *  - [data-parallax]  desplazamiento relativo al scroll (factor, p. ej. 0.08)
 *  - [data-story]     secuencia con progreso: define --p (0..1) y --in (entrada)
 *  - [data-theme-zone] / [data-section]  tema de la cabecera y sección activa
 *
 * Para migrar a GSAP/ScrollTrigger más adelante, basta reemplazar este archivo
 * respetando las mismas primitivas (initMotion, onScrollFrame, onZoneChange).
 */

export interface ScrollState {
  y: number;
  vh: number;
  vw: number;
  /** 1 = bajando, -1 = subiendo, 0 = quieto */
  dir: 1 | -1 | 0;
  dy: number;
}

type FrameFn = (s: ScrollState) => void;

const isBrowser = typeof window !== 'undefined';
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function prefersReducedMotion(): boolean {
  if (!isBrowser) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canHover(): boolean {
  if (!isBrowser) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/* ------------------------------------------------------------------ */
/* Bucle de scroll único                                               */
/* ------------------------------------------------------------------ */

const state: ScrollState = { y: 0, vh: 0, vw: 0, dir: 0, dy: 0 };
const subscribers = new Set<FrameFn>();
let raf = 0;
let started = false;
let lastY = 0;

function frame() {
  raf = 0;
  const y = window.scrollY;
  state.dy = y - lastY;
  if (state.dy > 0) state.dir = 1;
  else if (state.dy < 0) state.dir = -1;
  lastY = y;
  state.y = y;
  state.vh = window.innerHeight;
  state.vw = window.innerWidth;
  subscribers.forEach((fn) => fn(state));
}

export function requestFrame() {
  if (!isBrowser) return;
  if (!raf) raf = requestAnimationFrame(frame);
}

function start() {
  if (started || !isBrowser) return;
  started = true;
  lastY = window.scrollY;
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame, { passive: true });
  window.addEventListener('orientationchange', requestFrame, { passive: true });
}

export function onScrollFrame(fn: FrameFn): () => void {
  if (!isBrowser) return () => {};
  start();
  subscribers.add(fn);
  requestFrame();
  return () => {
    subscribers.delete(fn);
  };
}

/* ------------------------------------------------------------------ */
/* Zonas de tema / sección activa                                      */
/* ------------------------------------------------------------------ */

export interface ZoneInfo {
  theme: string;
  section: string;
}
type ZoneFn = (z: ZoneInfo) => void;
const zoneSubs = new Set<ZoneFn>();
let currentZone: ZoneInfo = { theme: 'dark', section: '' };
let zoneReady = false;
let zoneEls: HTMLElement[] = [];

export function onZoneChange(fn: ZoneFn): () => void {
  zoneSubs.add(fn);
  // Solo se emite el valor actual si ya fue medido (evita parpadeos al montar).
  if (zoneReady) fn(currentZone);
  return () => {
    zoneSubs.delete(fn);
  };
}

function updateZones(probeY: number) {
  let found: HTMLElement | null = null;
  for (const el of zoneEls) {
    const r = el.getBoundingClientRect();
    if (r.top <= probeY && r.bottom > probeY) {
      found = el;
      // la última coincidencia gana (permite zonas anidadas)
    }
  }
  if (found) zoneReady = true;
  const next: ZoneInfo = found
    ? { theme: found.dataset.themeZone || 'dark', section: found.dataset.section || '' }
    : currentZone;
  if (next.theme !== currentZone.theme || next.section !== currentZone.section) {
    currentZone = next;
    zoneSubs.forEach((fn) => fn(currentZone));
  }
}

/* ------------------------------------------------------------------ */
/* Inicialización por página                                           */
/* ------------------------------------------------------------------ */

interface ParallaxItem {
  el: HTMLElement;
  box: HTMLElement;
  speed: number;
  visible: boolean;
  last: number;
}
interface StoryItem {
  el: HTMLElement;
  p: number;
  e: number;
}
interface ExitItem {
  el: HTMLElement;
  x: number;
  recede: boolean;
}

export function initMotion(root: ParentNode = document): () => void {
  if (!isBrowser) return () => {};
  const html = document.documentElement;
  const reduced = prefersReducedMotion() || html.classList.contains('rm');
  const disposers: Array<() => void> = [];

  /* --- Reveals ---------------------------------------------------- */
  // Con "reducir movimiento" se siguen observando: el CSS los resuelve con un fundido sin desplazamiento.
  const revealEls = Array.from(root.querySelectorAll<HTMLElement>('[data-rv]:not(.is-in)'));
  if (revealEls.length) {
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-in'));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          for (const en of entries) {
            if (en.isIntersecting) {
              (en.target as HTMLElement).classList.add('is-in');
              io.unobserve(en.target);
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0 },
      );
      revealEls.forEach((el) => io.observe(el));
      disposers.push(() => io.disconnect());
    }
  }

  /* --- Parallax --------------------------------------------------- */
  const parallax: ParallaxItem[] = [];
  if (!reduced) {
    root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || '0');
      const box = el.parentElement;
      if (!speed || !box) return;
      parallax.push({ el, box, speed, visible: false, last: NaN });
    });
    if (parallax.length && 'IntersectionObserver' in window) {
      const pio = new IntersectionObserver(
        (entries) => {
          for (const en of entries) {
            const item = parallax.find((p) => p.box === en.target);
            if (item) item.visible = en.isIntersecting;
          }
          requestFrame();
        },
        { rootMargin: '25% 0px 25% 0px' },
      );
      parallax.forEach((p) => pio.observe(p.box));
      disposers.push(() => pio.disconnect());
    } else {
      parallax.forEach((p) => (p.visible = true));
    }
  }

  /* --- Historias (secuencias con progreso) ------------------------ */
  const stories: StoryItem[] = [];
  root.querySelectorAll<HTMLElement>('[data-story]').forEach((el) => {
    stories.push({ el, p: NaN, e: NaN });
  });

  /* --- Salida: --x 0..1 ------------------------------------------- */
  // data-exit          -> cuanto del elemento ya salio por arriba (portadas de alto completo)
  // data-exit="recede" -> 0 cuando su borde inferior toca el pie de la pantalla, 1 cuando llega arriba:
  //                       la seccion se repliega mientras la siguiente la cubre.
  const exits: ExitItem[] = [];
  if (!reduced) {
    root.querySelectorAll<HTMLElement>('[data-exit]').forEach((el) =>
      exits.push({ el, x: NaN, recede: el.dataset.exit === 'recede' }),
    );
  }

  /* --- Zonas ------------------------------------------------------ */
  zoneEls = Array.from(document.querySelectorAll<HTMLElement>('[data-theme-zone]'));

  const tick: FrameFn = (s) => {
    // 1) lecturas
    const pr: Array<{ item: ParallaxItem; y: number }> = [];
    for (const item of parallax) {
      if (!item.visible) continue;
      const r = item.box.getBoundingClientRect();
      // -1 (entra por abajo) .. +1 (sale por arriba) -> desplazamiento acotado a +/- speed * alto de la caja
      const t = clamp((r.top + r.height / 2 - s.vh / 2) / ((s.vh + r.height) / 2), -1, 1);
      pr.push({ item, y: -t * item.speed * r.height });
    }
    const st: Array<{ item: StoryItem; p: number; e: number }> = [];
    for (const item of stories) {
      const r = item.el.getBoundingClientRect();
      if (r.bottom < -s.vh * 0.5 || r.top > s.vh * 1.5) continue;
      const travel = r.height - s.vh;
      const p = travel > 0 ? clamp(-r.top / travel, 0, 1) : clamp(1 - (r.top + r.height) / (s.vh + r.height), 0, 1);
      const e = clamp(1 - r.top / s.vh, 0, 1);
      st.push({ item, p, e });
    }
    const ex: Array<{ item: ExitItem; x: number }> = [];
    for (const item of exits) {
      const r = item.el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > s.vh) continue;
      const x = item.recede ? clamp(1 - r.bottom / s.vh, 0, 1) : clamp(-r.top / Math.max(r.height, 1), 0, 1);
      ex.push({ item, x });
    }
    // 2) escrituras
    for (const { item, x } of ex) {
      const xv = Math.round(x * 1000) / 1000;
      if (xv !== item.x) {
        item.x = xv;
        item.el.style.setProperty('--x', String(xv));
      }
    }
    for (const { item, y } of pr) {
      const v = Math.round(y * 10) / 10;
      if (v !== item.last) {
        item.last = v;
        item.el.style.transform = `translate3d(0, ${v}px, 0)`;
      }
    }
    for (const { item, p, e } of st) {
      const pv = Math.round(p * 1000) / 1000;
      const ev = Math.round(e * 1000) / 1000;
      if (pv !== item.p) {
        item.p = pv;
        item.el.style.setProperty('--p', String(pv));
      }
      if (ev !== item.e) {
        item.e = ev;
        item.el.style.setProperty('--in', String(ev));
      }
    }
    updateZones(Math.min(48, s.vh * 0.08));
  };

  if (reduced) {
    // Sin movimiento: las secuencias muestran su estado final y quedan apiladas.
    stories.forEach((s) => {
      s.el.style.setProperty('--p', '1');
      s.el.style.setProperty('--in', '1');
    });
  }
  const off = onScrollFrame(tick);
  disposers.push(off);

  // recalcular al cargar imágenes/fuentes (cambia el layout)
  const onLoad = () => requestFrame();
  window.addEventListener('load', onLoad);
  if (document.fonts && 'ready' in document.fonts) document.fonts.ready.then(onLoad).catch(() => {});
  disposers.push(() => window.removeEventListener('load', onLoad));

  return () => {
    disposers.forEach((d) => d());
    parallax.forEach((p) => (p.el.style.transform = ''));
    exits.forEach((x) => x.el.style.removeProperty('--x'));
  };
}

/* ------------------------------------------------------------------ */
/* Utilidades de desplazamiento                                        */
/* ------------------------------------------------------------------ */

export function scrollToTop(smooth = true) {
  if (!isBrowser) return;
  window.scrollTo({ top: 0, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
}

export function scrollToId(id: string, smooth = true): boolean {
  if (!isBrowser) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  const top = el.getBoundingClientRect().top + window.scrollY - 0;
  window.scrollTo({ top, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
  return true;
}
