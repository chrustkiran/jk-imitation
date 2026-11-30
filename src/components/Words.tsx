import { Fragment, useRef } from 'react';
import { motion, type Target } from 'framer-motion';
import { EASE_OUT } from '../motion';
import { useScreen } from './ScreenContext';
import { useReveal } from './useReveal';

type Tag = 'h1' | 'h2' | 'h3' | 'p';
const TAGS = { h1: motion.h1, h2: motion.h2, h3: motion.h3, p: motion.p } as unknown as Record<Tag, typeof motion.div>;

interface Props {
  text: string;
  as?: Tag;
  id?: string;
  className?: string;
  /** Seconds to wait once it is due to appear. */
  delay?: number;
}

/**
 * A headline whose words rise into place one after another, each from behind its own line, the
 * way type is set on a shop sign. It plays when the headline scrolls into view. Screen readers
 * get the whole sentence; with reduced motion the words simply fade in together.
 */
export function Words({ text, as = 'h2', id, className, delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useReveal(ref, { delay, margin: '0px 0px -8% 0px' });
  const { reduce } = useScreen();
  const Tag = TAGS[as];
  const words = text.split(' ');
  const hidden: Target = reduce ? { opacity: 0 } : { y: '112%' };
  const shown: Target = reduce ? { opacity: 1 } : { y: '0%' };

  return (
    <Tag ref={ref} id={id} className={className} aria-label={text}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="word" aria-hidden="true">
            <motion.span
              className="word__in"
              initial={hidden}
              animate={state ? shown : hidden}
              transition={{ duration: reduce ? 0.5 : 0.85, delay: (state?.delay ?? 0) + (reduce ? 0 : i * 0.07), ease: EASE_OUT }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  );
}
