import type { MotionProps, Transition, Variants } from 'framer-motion';

/**
 * Shared motion vocabulary. Colours are CSS variables (defined in styles.css), so there is
 * one palette to change. Motion is kept for moments that help: pressing a button, opening a
 * page, the splash screen. It is never decoration.
 */

type Bezier = [number, number, number, number];

/** Quick start, long soft landing. */
export const EASE_OUT: Bezier = [0.2, 0.7, 0.2, 1];
/** Slow-fast-slow curve of the page zoom and the splash curtain. */
export const EASE_ZOOM: Bezier = [0.7, 0, 0.2, 1];
/** CSS `ease`, kept for the fades that used it. */
export const EASE_SOFT: Bezier = [0.25, 0.1, 0.25, 1];

/** Snappy spring for pressing things. */
export const SPRING = { type: 'spring', stiffness: 420, damping: 30, mass: 0.7 } as const;

const FEEL: Transition = { default: { duration: 0.18, ease: EASE_OUT }, scale: SPRING };

/**
 * Wires a set of `rest` / `hover` / `tap` variants to hover and press. Spread the result
 * onto a motion.* element; children that declare the same variant names follow along.
 */
export function interactive(variants: Variants): MotionProps {
  return { variants, initial: 'rest', animate: 'rest', whileHover: 'hover', whileTap: 'tap', transition: FEEL };
}

/** Main action: charcoal, turning a deep rose on hover. */
export const darkProps = interactive({
  rest: { scale: 1, backgroundColor: 'var(--ink)' },
  hover: { backgroundColor: 'var(--rose-dark)' },
  tap: { scale: 0.98 },
});

/** Outlined button: fills with charcoal on hover. */
export const outlineProps = interactive({
  rest: { scale: 1, backgroundColor: 'rgba(47, 39, 39, 0)', color: 'var(--ink)' },
  hover: { backgroundColor: 'var(--ink)', color: '#FFFFFF' },
  tap: { scale: 0.98 },
});

/** The WhatsApp button, the only green on the site, so it is easy to spot. */
export const waProps = interactive({
  rest: { scale: 1, backgroundColor: 'var(--wa)' },
  hover: { backgroundColor: 'var(--wa-dark)' },
  tap: { scale: 0.98 },
});

/** White button for the dark footer. */
export const lightProps = interactive({
  rest: { scale: 1, backgroundColor: '#FFFFFF' },
  hover: { backgroundColor: 'var(--blush-100)' },
  tap: { scale: 0.98 },
});

/** Photo tiles only press in; the photo inside pushes in very slightly (see `tileZoom`). */
export const tileProps = interactive({ rest: { scale: 1 }, hover: {}, tap: { scale: 0.985 } });

export const tileZoom: Variants = {
  rest: { scale: 1, transition: { duration: 0.6, ease: EASE_OUT } },
  hover: { scale: 1.035, transition: { duration: 0.6, ease: EASE_OUT } },
};

/** Outlined button for the dark "window" band: fills white on hover. */
export const ghostProps = interactive({
  rest: { scale: 1, backgroundColor: 'rgba(255, 255, 255, 0)', color: '#FFFFFF' },
  hover: { backgroundColor: '#FFFFFF', color: '#2F2727' },
  tap: { scale: 0.98 },
});
