import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { assetUrl, imageMeta, srcSet } from '../data/images';
import type { Shot } from '../data/projects';
import { prefersReducedMotion } from '../motion/engine';
import { cx } from './cx';

const MAX_ZOOM = 3;
const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

type View = { s: number; x: number; y: number };
const REST: View = { s: 1, x: 0, y: 0 };

/**
 * Visor a pantalla completa. Flechas y teclado (←/→, Inicio/Fin, +/−, Esc), contador,
 * zoom con doble clic, doble toque o pellizco, arrastre para mover la foto ampliada y
 * deslizamiento lateral en pantallas tactiles. La foto se muestra completa (contain).
 */
export function Lightbox({
  shots,
  index,
  title,
  onIndex,
  onClose,
}: {
  shots: Shot[];
  index: number;
  title: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const [view, setView] = useState<View>(REST);
  const [shown, setShown] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ x: number; y: number; t: number; dist: number; s: number; moved: boolean; multi: boolean } | null>(null);
  const lastTap = useRef(0);

  const total = shots.length;
  const shot = shots[index];
  // el indice vigente se guarda aparte: dos pasos rapidos seguidos no leen el mismo valor
  const current = useRef(index);
  current.current = index;
  const go = useCallback(
    (d: number) => {
      current.current = (current.current + d + total) % total;
      onIndex(current.current);
    },
    [total, onIndex],
  );

  // al cambiar de foto vuelve al encuadre completo
  useEffect(() => setView(REST), [index]);

  // apertura: bloquea el scroll de la pagina, deja el resto inerte y lleva el foco al visor
  useEffect(() => {
    const html = document.documentElement;
    const opener = document.activeElement as HTMLElement | null;
    const main = document.getElementById('main');
    const header = document.querySelector<HTMLElement>('.hdr');
    html.classList.add('lb-open');
    main?.setAttribute('inert', '');
    header?.setAttribute('inert', '');
    closeBtn.current?.focus({ preventScroll: true });
    const raf = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove('lb-open');
      main?.removeAttribute('inert');
      header?.removeAttribute('inert');
      opener?.focus({ preventScroll: true });
    };
  }, []);

  // vecinas precargadas: el paso a la siguiente foto no espera la red
  useEffect(() => {
    [index + 1, index - 1].forEach((i) => {
      const s = shots[(i + total) % total];
      if (!s) return;
      const pre = new Image();
      pre.sizes = '100vw';
      pre.srcset = srcSet(s.image, 'webp');
    });
  }, [index, shots, total]);

  const bounds = useCallback((v: View): View => {
    const el = img.current;
    if (!el || v.s <= 1) return REST;
    const mx = (el.clientWidth * (v.s - 1)) / 2;
    const my = (el.clientHeight * (v.s - 1)) / 2;
    return { s: v.s, x: clamp(v.x, -mx, mx), y: clamp(v.y, -my, my) };
  }, []);

  /** Amplia (o vuelve) manteniendo bajo el puntero el punto donde se hizo el gesto. */
  const zoomAt = useCallback(
    (cx: number, cy: number, target?: number) => {
      const el = img.current;
      if (!el) return;
      setView((v) => {
        const s = target ?? (v.s > 1 ? 1 : 2.2);
        if (s <= 1) return REST;
        const r = el.getBoundingClientRect();
        const dx = cx - (r.left + r.width / 2);
        const dy = cy - (r.top + r.height / 2);
        const k = s / v.s;
        return bounds({ s, x: v.x * k - dx * (k - 1), y: v.y * k - dy * (k - 1) });
      });
    },
    [bounds],
  );
  const zoomStep = (dir: 1 | -1) => {
    const r = img.current?.getBoundingClientRect();
    if (!r) return;
    const target = clamp((view.s > 1 ? view.s : 1) + dir * 0.8, 1, MAX_ZOOM);
    zoomAt(r.left + r.width / 2, r.top + r.height / 2, target);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (view.s > 1) setView(REST);
      else onClose();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      onIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onIndex(total - 1);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoomStep(1);
    } else if (e.key === '-') {
      e.preventDefault();
      zoomStep(-1);
    } else if (e.key === 'Tab') {
      // el foco no sale del visor (tampoco si un clic sobre la foto lo dejo en el documento)
      const f = dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled])');
      if (!f || !f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (!dialog.current?.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  // el teclado se escucha en todo el documento mientras el visor esta abierto:
  // un clic sobre la foto no debe dejar sin efecto las flechas ni Esc
  const keyRef = useRef(onKey);
  keyRef.current = onKey;
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  // ---- gestos (mouse, lapiz y tactil con la misma logica) ----
  const down = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    try {
      stage.current?.setPointerCapture(e.pointerId);
    } catch {
      /* puntero ya liberado: el gesto sigue funcionando sin captura */
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    gesture.current = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      dist: pts.length === 2 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0,
      s: view.s,
      moved: false,
      // un pellizco nunca cuenta como deslizamiento ni como toque, aunque se levante un dedo antes
      multi: pts.length > 1 || Boolean(gesture.current?.multi && pointers.current.size > 1),
    };
  };
  const move = (e: RPointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    const g = gesture.current;
    if (!prev || !g) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    if (pts.length === 2 && g.dist) {
      // pellizco
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const s = clamp((g.s * d) / g.dist, 1, MAX_ZOOM);
      g.moved = true;
      setView((v) => bounds({ ...v, s }));
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    if (Math.abs(e.clientX - g.x) > 6 || Math.abs(e.clientY - g.y) > 6) g.moved = true;
    if (view.s > 1) setView((v) => bounds({ s: v.s, x: v.x + dx, y: v.y + dy }));
  };
  const up = (e: RPointerEvent) => {
    const g = gesture.current;
    pointers.current.delete(e.pointerId);
    if (!g) return;
    if (g.multi) {
      if (!pointers.current.size) gesture.current = null;
      return;
    }
    gesture.current = null;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    const fast = performance.now() - g.t < 600;
    // deslizamiento lateral para cambiar de foto (solo sin ampliar)
    if (view.s === 1 && fast && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      go(dx < 0 ? 1 : -1);
      return;
    }
    if (g.moved) return;
    // doble toque / doble clic: ampliar o volver
    const now = performance.now();
    if (now - lastTap.current < 320) {
      lastTap.current = 0;
      zoomAt(e.clientX, e.clientY);
    } else {
      lastTap.current = now;
    }
  };

  // la rueda no mueve la pagina de fondo; con Ctrl (o pellizco de trackpad) amplia
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!e.ctrlKey) return;
      const r = img.current?.getBoundingClientRect();
      if (!r) return;
      setView((v) => {
        const s = clamp(v.s * Math.exp(-e.deltaY * 0.01), 1, MAX_ZOOM);
        if (s === 1) return REST;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const k = s / v.s;
        return bounds({ s, x: v.x * k - dx * (k - 1), y: v.y * k - dy * (k - 1) });
      });
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [bounds]);

  if (!shot) return null;
  const m = imageMeta(shot.image);
  const top = m.widths[m.widths.length - 1];
  const zoomed = view.s > 1;
  const still = prefersReducedMotion();

  return createPortal(
    <div
      ref={dialog}
      className={cx('lb', shown && 'is-shown', still && 'is-still')}
      role="dialog"
      aria-modal="true"
      aria-label={`${title}: visor de imágenes`}
    >
      <div className="lb__bar">
        <p className="lb__count" aria-live="polite">
          <span className="sr-only">Imagen </span>
          <span>{pad(index + 1)}</span>
          <i aria-hidden="true" />
          <span>
            <span className="sr-only">de </span>
            {pad(total)}
          </span>
        </p>
        <p className="lb__title">{title}</p>
        <div className="lb__tools">
          <button type="button" className="lb__btn" onClick={() => zoomStep(-1)} disabled={!zoomed} aria-label="Alejar">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M5 12h14" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </button>
          <button type="button" className="lb__btn" onClick={() => zoomStep(1)} disabled={view.s >= MAX_ZOOM} aria-label="Ampliar">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M5 12h14M12 5v14" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </button>
          <button ref={closeBtn} type="button" className="lb__btn lb__close" onClick={onClose}>
            <span>Cerrar</span>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={stage}
        className={cx('lb__stage', zoomed && 'is-zoomed')}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <figure className="lb__fig" key={shot.image}>
          <picture>
            <source type="image/avif" srcSet={srcSet(shot.image, 'avif')} sizes="100vw" />
            <source type="image/webp" srcSet={srcSet(shot.image, 'webp')} sizes="100vw" />
            <img
              ref={img}
              src={assetUrl(`img/${shot.image}-${top}.webp`)}
              width={m.w}
              height={m.h}
              alt={shot.alt}
              draggable={false}
              style={{
                transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`,
                ['--img-bg' as string]: m.color,
              }}
            />
          </picture>
        </figure>
        <button type="button" className="lb__nav lb__nav--prev" onClick={() => go(-1)} aria-label="Imagen anterior">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
            <path d="M15 4l-8 8 8 8" stroke="currentColor" strokeWidth="1.25" fill="none" />
          </svg>
        </button>
        <button type="button" className="lb__nav lb__nav--next" onClick={() => go(1)} aria-label="Imagen siguiente">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
            <path d="M9 4l8 8-8 8" stroke="currentColor" strokeWidth="1.25" fill="none" />
          </svg>
        </button>
      </div>

      <p className="lb__cap">{shot.alt}</p>
      <p className="lb__hint" aria-hidden="true">
        {zoomed ? 'Arrastrá para recorrer la imagen · Esc para volver' : 'Doble clic o doble toque para ampliar'}
      </p>
    </div>,
    document.body,
  );
}
