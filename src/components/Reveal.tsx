import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion, useInView, type HTMLMotionProps, type Target, type UseInViewOptions } from 'framer-motion';
import { EASE_OUT } from '../motion';
import { useScreen } from './ScreenContext';

interface Timing {
  /** Seconds to wait once the element is due to appear. */
  delay?: number;
  /** Spread elements that appear together from left to right, by their x position. */
  stagger?: boolean;
  /** Inset of the trigger line (IntersectionObserver rootMargin). Negative = further in. */
  margin?: UseInViewOptions['margin'];
  /** How much of the element must be visible. */
  amount?: UseInViewOptions['amount'];
}

interface RevealState {
  delay: number;
}

/** Longest left-to-right stagger offset, in seconds. */
const STAGGER_SPAN = 0.3;

/**
 * Returns null until the element should appear, then `{ delay }`. It appears when it has
 * scrolled into its screen's viewport AND its screen is ready (visible and settled).
 * Once shown it stays shown, so coming back to a screen never replays it.
 */
function useReveal(
  ref: RefObject<HTMLElement>,
  { delay = 0, stagger = false, margin = '0px 0px -6% 0px', amount = 'some' }: Timing = {},
): RevealState | null {
  const { rootRef, ready } = useScreen();
  const inView = useInView(ref, { root: rootRef, margin, amount, once: true });
  const [state, setState] = useState<RevealState | null>(null);

  useEffect(() => {
    if (state || !ready || !inView) return;
    let wait = delay;
    const el = ref.current;
    const root = rootRef.current;
    if (stagger && el && root) {
      const box = el.getBoundingClientRect();
      const rootBox = root.getBoundingClientRect();
      wait += Math.min(STAGGER_SPAN, Math.max(0, (box.left - rootBox.left) / rootBox.width) * 0.4);
    }
    setState({ delay: wait });
  }, [state, ready, inView]);

  return state;
}

type Tag = 'div' | 'span' | 'p' | 'h1' | 'h2' | 'section' | 'footer' | 'li';

// One motion component per tag. They take the same props for our purposes, and indexing
// `motion` with a union of tags makes TypeScript build an enormous type, so look them up here.
const TAGS = {
  div: motion.div,
  span: motion.span,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  section: motion.section,
  footer: motion.footer,
  li: motion.li,
} as unknown as Record<Tag, typeof motion.div>;

export type RevealProps = Timing &
  Omit<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'exit' | 'transition'> & {
    as?: Tag;
    /** Slides in from this many px below. Off by default: a quiet fade is enough. */
    y?: number;
    duration?: number;
  };

/**
 * Fades an element in when it scrolls into view. Used on the pieces and the first screenful,
 * so the page settles in rather than appearing all at once. Quiet on purpose.
 */
export function Reveal({ as = 'div', delay, stagger, margin, amount, y = 0, duration = 0.6, ...rest }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useReveal(ref, { delay, stagger, margin, amount });
  const { reduce } = useScreen();
  const Tag = TAGS[as];
  // With reduced motion there is no slide, only a fade.
  const hidden: Target = reduce || !y ? { opacity: 0 } : { opacity: 0, y };
  const shown: Target = reduce || !y ? { opacity: 1 } : { opacity: 1, y: 0 };

  return (
    <Tag
      ref={ref}
      initial={hidden}
      animate={state ? shown : hidden}
      transition={{ duration, delay: state?.delay ?? 0, ease: EASE_OUT }}
      {...rest}
    />
  );
}
