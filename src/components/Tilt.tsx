import { useRef, type PointerEvent, type ReactNode } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useScreen } from './ScreenContext';

interface Props {
  children: ReactNode;
  className?: string;
  /** Largest tilt in degrees. */
  tilt?: number;
}

/**
 * A photo that leans toward the mouse, with a soft glint of light that follows it, like turning a
 * piece in your hand under a lamp. Mouse only, and still with reduced motion.
 */
export function Tilt({ children, className, tilt = 7 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const { reduce } = useScreen();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 180, damping: 18 });
  const sy = useSpring(py, { stiffness: 180, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-tilt, tilt]);
  const rotateX = useTransform(sy, [0, 1], [tilt, -tilt]);
  const gx = useTransform(sx, [0, 1], [0, 100]);
  const gy = useTransform(sy, [0, 1], [0, 100]);
  const glint = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255, 244, 214, 0.55), rgba(255, 244, 214, 0) 55%)`;
  const glintOpacity = useSpring(0, { stiffness: 200, damping: 24 });

  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const b = ref.current.getBoundingClientRect();
    px.set((e.clientX - b.left) / b.width);
    py.set((e.clientY - b.top) / b.height);
    glintOpacity.set(1);
  };
  const leave = () => {
    px.set(0.5);
    py.set(0.5);
    glintOpacity.set(0);
  };

  return (
    <motion.span
      ref={ref}
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {children}
      <motion.span aria-hidden="true" className="tilt__glint" style={{ background: glint, opacity: glintOpacity }} />
    </motion.span>
  );
}
