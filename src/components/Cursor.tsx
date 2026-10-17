import { useEffect, useRef } from 'react';
import { canHover, onScrollFrame, prefersReducedMotion } from '../motion/engine';

/**
 * Etiqueta contextual que acompaña al cursor SOLO sobre elementos [data-cursor].
 * No reemplaza ni oculta el cursor nativo. Solo desktop con puntero fino.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const txt = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!canHover() || prefersReducedMotion()) return;
    const el = ref.current!;
    let x = -1,
      y = -1,
      cx = 0,
      cy = 0,
      raf = 0,
      active = false;

    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };

    // Decide si hay etiqueta bajo el puntero (tambien al hacer scroll con el mouse quieto).
    const probe = () => {
      if (x < 0) return;
      const t = document.elementFromPoint(x, y)?.closest?.('[data-cursor]') as HTMLElement | null;
      const label = t?.dataset.cursor || '';
      if (label) {
        if (txt.current && txt.current.textContent !== label) txt.current.textContent = label;
        if (!active) {
          active = true;
          cx = x;
          cy = y;
          el.dataset.on = 'true';
        }
      } else if (active) {
        active = false;
        el.dataset.on = 'false';
      }
    };

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
      probe();
    };
    const leave = () => {
      x = y = -1;
      active = false;
      el.dataset.on = 'false';
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    const off = onScrollFrame(probe);
    return () => {
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      off();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" data-on="false" aria-hidden="true">
      <span ref={txt} className="cursor__txt" />
    </div>
  );
}
