import { useEffect, useState, type RefObject } from 'react';
import { useInView, type UseInViewOptions } from 'framer-motion';
import { useScreen } from './ScreenContext';

export interface Timing {
  /** Seconds to wait once the element is due to appear. */
  delay?: number;
  /** Spread elements that appear together from left to right, by their x position. */
  stagger?: boolean;
  /** Inset of the trigger line (IntersectionObserver rootMargin). Negative = further in. */
  margin?: UseInViewOptions['margin'];
  /** How much of the element must be visible. */
  amount?: UseInViewOptions['amount'];
}

export interface RevealState {
  delay: number;
}

/** Longest left-to-right stagger offset, in seconds. */
const STAGGER_SPAN = 0.3;

/**
 * Returns null until the element should appear, then `{ delay }`. It appears when it has
 * scrolled into its screen's viewport AND its screen is ready (visible and settled).
 * Once shown it stays shown, so coming back to a screen never replays it.
 */
export function useReveal(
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
