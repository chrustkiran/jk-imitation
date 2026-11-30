import { useRef } from 'react';
import { motion, type HTMLMotionProps, type Target } from 'framer-motion';
import { EASE_OUT } from '../motion';
import { useScreen } from './ScreenContext';
import { useReveal, type Timing } from './useReveal';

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
 * Fades an element in when it scrolls into view, so the page settles in rather than appearing
 * all at once.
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
