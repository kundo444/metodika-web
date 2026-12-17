/**
 * Motor de movimiento nativo (sin dependencias).
 *
 * Principios:
 *  - Scroll nativo: en pantallas tactiles nunca se intercepta. Con mouse/trackpad la rueda
 *    se suaviza levemente (initSmoothWheel); teclado, barra y anclas siguen siendo nativos.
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

/** Lectura: zona bajo la cabecera. Se llama en la fase de lecturas del cuadro. */
function measureZone(probeY: number): HTMLElement | null {
  let found: HTMLElement | null = null;
  for (const el of zoneEls) {
    const r = el.getBoundingClientRect();
    if (r.top <= probeY && r.bottom > probeY) {
      found = el;
      // la última coincidencia gana (permite zonas anidadas)
    }
  }
  return found;
}

function applyZone(found: HTMLElement | null) {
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
  stopWheel(); // una pagina nueva arranca sin inercia pendiente de la anterior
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
  // data-exit="recede" -> 0 mientras su borde inferior esta por debajo del 60 % de la pantalla, 1 cuando
  //                       llega arriba: la seccion se repliega mientras la siguiente la cubre. El umbral
  //                       evita que un bloque corto quede atenuado mientras todavia se lee.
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
    // la zona se mide junto con el resto: medir despues de escribir forzaria un recalculo por cuadro
    const zone = measureZone(Math.min(48, s.vh * 0.08));
    const ex: Array<{ item: ExitItem; x: number }> = [];
    for (const item of exits) {
      const r = item.el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > s.vh) continue;
      const x = item.recede
        ? clamp(1 - r.bottom / (s.vh * 0.6), 0, 1)
        : clamp(-r.top / Math.max(r.height, 1), 0, 1);
      ex.push({ item, x });
    }
    // 2) escrituras
    for (const { item, x } of ex) {
      const xv = Math.round(x * 1000) / 1000;
      if (xv !== item.x) {
        if (item.recede) item.el.classList.toggle('is-exiting', xv > 0 && xv < 1);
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
    applyZone(zone);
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
    exits.forEach((x) => {
      x.el.style.removeProperty('--x');
      x.el.classList.remove('is-exiting');
    });
  };
}

/* ------------------------------------------------------------------ */
/* Utilidades de desplazamiento                                        */
/* ------------------------------------------------------------------ */

export function scrollToTop(smooth = true) {
  if (!isBrowser) return;
  stopWheel();
  window.scrollTo({ top: 0, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
}

export function scrollToId(id: string, smooth = true): boolean {
  if (!isBrowser) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  stopWheel();
  const top = el.getBoundingClientRect().top + window.scrollY - 0;
  window.scrollTo({ top, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' });
  return true;
}

/* ------------------------------------------------------------------ */
/* Rueda suave                                                         */
/* ------------------------------------------------------------------ */
/*
 * Solo para mouse/trackpad en escritorio y sin "reducir movimiento". Cada giro de la rueda
 * mueve un objetivo y la pagina lo alcanza con una desaceleracion corta (~250 ms), en lugar
 * de saltar de a 100 px. En pantallas tactiles el scroll sigue siendo el del sistema: su
 * inercia ya es fluida y cualquier capa encima la empeora. Teclado, barra de desplazamiento,
 * anclas y lectores de pantalla no pasan por aqui.
 */

const WHEEL_EASE = 0.2; // fraccion del recorrido pendiente que se cubre en cada cuadro de 60 Hz
let wheelOn = false;
let wheelRaf = 0;
let wheelTarget = 0;
let wheelCurrent = 0;
let wheelLast = 0;

function stopWheel() {
  if (wheelRaf) cancelAnimationFrame(wheelRaf);
  wheelRaf = 0;
}

function maxScroll() {
  return document.documentElement.scrollHeight - window.innerHeight;
}

function wheelStep(now: number) {
  const dt = Math.min(64, now - wheelLast || 16.7);
  wheelLast = now;
  // independiente de la frecuencia de refresco: a 120 Hz cada paso cubre menos
  const k = 1 - Math.pow(1 - WHEEL_EASE, dt / 16.7);
  wheelCurrent += (wheelTarget - wheelCurrent) * k;
  if (Math.abs(wheelTarget - wheelCurrent) < 0.5) {
    wheelCurrent = wheelTarget;
    wheelRaf = 0;
  } else {
    wheelRaf = requestAnimationFrame(wheelStep);
  }
  window.scrollTo(0, wheelCurrent);
}

/** Algun ancestro del puntero puede desplazarse por su cuenta en esa direccion. */
function scrollsInside(target: EventTarget | null, dy: number): boolean {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.scrollHeight > el.clientHeight) {
      const oy = getComputedStyle(el).overflowY;
      if (oy === 'auto' || oy === 'scroll') {
        if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight) return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

function onWheel(e: WheelEvent) {
  const html = document.documentElement;
  if (e.defaultPrevented || e.ctrlKey || html.classList.contains('menu-open') || html.classList.contains('lb-open')) return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1);
  if (!dy || scrollsInside(e.target, dy)) return;
  e.preventDefault();
  if (!wheelRaf) {
    // otra fuente movio la pagina (teclado, barra, ancla): se parte de donde esta
    wheelCurrent = wheelTarget = window.scrollY;
    wheelLast = performance.now();
    wheelRaf = requestAnimationFrame(wheelStep);
  }
  wheelTarget = clamp(wheelTarget + dy, 0, maxScroll());
}

export function initSmoothWheel(): () => void {
  if (!isBrowser || wheelOn || prefersReducedMotion() || !canHover()) return () => {};
  wheelOn = true;
  const html = document.documentElement;
  html.classList.add('sw-on');
  window.addEventListener('wheel', onWheel, { passive: false });
  return () => {
    wheelOn = false;
    stopWheel();
    html.classList.remove('sw-on');
    window.removeEventListener('wheel', onWheel);
  };
}
