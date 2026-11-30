import { useRef, type PointerEvent, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useScreen } from './ScreenContext';

/**
 * Wraps a button so it leans a little toward the mouse as it comes close, and settles back when it
 * leaves. Mouse only (touch has no "near"), and not at all with reduced motion.
 */
export function Magnetic({ children, pull = 0.28 }: { children: ReactNode; pull?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { reduce } = useScreen();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 220, damping: 16, mass: 0.6 });
  const y = useSpring(my, { stiffness: 220, damping: 16, mass: 0.6 });

  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const b = ref.current.getBoundingClientRect();
    mx.set((e.clientX - (b.left + b.width / 2)) * pull);
    my.set((e.clientY - (b.top + b.height / 2)) * pull);
  };
  const leave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.span ref={ref} className="magnetic" style={{ x, y }} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </motion.span>
  );
}
