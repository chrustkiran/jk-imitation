import { useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { ZoomIcon } from './Icons';
import { useScreen } from './ScreenContext';

/** How far the photo is magnified. Enough to see the setting and the stones of a ring. */
const SCALE = 2.4;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Lets people look closely at a piece, which matters for jewellery.
 *
 * - With a mouse: move over the photo and it magnifies under the pointer; move away and it settles back.
 * - On a phone or tablet: tap the photo to zoom in where you tapped, drag to look around, tap again to
 *   zoom out. While it is zoomed, a drag moves the picture instead of scrolling the page.
 * - With a keyboard or screen reader: the round button in the corner zooms in and out.
 *
 * A small hint on the photo says which of these applies, until it has been used once.
 */
export function ZoomablePhoto({ children, name }: { children: ReactNode; name: string }) {
  const { reduce } = useScreen();
  const ref = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [used, setUsed] = useState(false);
  const ox = useMotionValue(0.5);
  const oy = useMotionValue(0.5);
  const finger = useRef({ id: -1, x: 0, y: 0, ox: 0.5, oy: 0.5, moved: false });
  const hoverDevice = useMemo(() => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches, []);

  const setZoom = (on: boolean) => {
    setZoomed(on);
    if (on) setUsed(true);
  };
  const place = (e: PointerEvent<HTMLDivElement>) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    ox.set(clamp01((e.clientX - box.left) / box.width));
    oy.set(clamp01((e.clientY - box.top) / box.height));
  };
  const onButton = (e: PointerEvent<HTMLDivElement>) => !!(e.target as HTMLElement).closest('.zoom__btn');

  const onPointerEnter = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    place(e);
    setZoom(true);
  };
  const onPointerLeave = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') setZoom(false);
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' || onButton(e)) return;
    finger.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: ox.get(), oy: oy.get(), moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      place(e);
      return;
    }
    const f = finger.current;
    const box = ref.current?.getBoundingClientRect();
    if (f.id !== e.pointerId || !zoomed || !box) return;
    const dx = e.clientX - f.x;
    const dy = e.clientY - f.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) f.moved = true;
    // Dragging the picture right means the point it is magnified around moves left.
    ox.set(clamp01(f.ox - dx / (box.width * (SCALE - 1))));
    oy.set(clamp01(f.oy - dy / (box.height * (SCALE - 1))));
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' || onButton(e)) return;
    const f = finger.current;
    if (f.id !== e.pointerId) return;
    finger.current = { ...f, id: -1 };
    if (f.moved) return;
    if (zoomed) setZoom(false);
    else {
      place(e);
      setZoom(true);
    }
  };

  return (
    <div
      ref={ref}
      className="zoom"
      data-zoomed={zoomed ? 'true' : 'false'}
      style={{ touchAction: zoomed ? 'none' : 'pan-y' }}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        finger.current = { ...finger.current, id: -1 };
      }}
    >
      <motion.div
        className="zoom__lens"
        style={{ originX: ox, originY: oy }}
        animate={{ scale: zoomed ? SCALE : 1 }}
        transition={reduce ? { duration: 0.2 } : { type: 'spring', stiffness: 150, damping: 22 }}
      >
        {children}
      </motion.div>

      <motion.span
        aria-hidden="true"
        className="zoom__hint"
        initial={false}
        animate={{ opacity: zoomed || used ? 0 : 1, y: zoomed || used ? 6 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <ZoomIcon width={16} height={16} />
        {hoverDevice ? 'Move over the photo to zoom' : 'Tap the photo to zoom'}
      </motion.span>

      <button
        type="button"
        className="zoom__btn"
        aria-pressed={zoomed}
        aria-label={zoomed ? `Zoom out of ${name}` : `Zoom into ${name}`}
        onClick={() => {
          if (!zoomed) {
            ox.set(0.5);
            oy.set(0.5);
          }
          setZoom(!zoomed);
        }}
      >
        <ZoomIcon out={zoomed} />
      </button>
    </div>
  );
}
