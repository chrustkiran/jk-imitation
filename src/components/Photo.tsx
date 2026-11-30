import { useCallback, useState } from 'react';
import { motion, type MotionStyle } from 'framer-motion';

interface Props {
  src: string;
  alt: string;
  /** Where to centre the photo when it is cropped, e.g. '50% 30%'. */
  focus?: string;
  /** A photo with a transparent background: shown whole, with a soft shadow. */
  cutout?: boolean;
  eager?: boolean;
  className?: string;
  style?: MotionStyle;
}

/** A real photo, fading in once it has loaded so the page never shows half-drawn pictures. */
export function Photo({ src, alt, focus = '50% 50%', cutout, eager, className, style }: Props) {
  const [shown, setShown] = useState(false);
  // A photo already in the browser's cache can finish before React is listening for onLoad.
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (el && el.complete && el.naturalWidth > 0) setShown(true);
  }, []);

  return (
    <motion.img
      ref={ref}
      src={src}
      alt={alt}
      className={['photo', cutout && 'photo--cutout', className].filter(Boolean).join(' ')}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      initial={false}
      animate={{ opacity: shown ? 1 : 0 }}
      transition={{ duration: 0.45 }}
      onLoad={() => setShown(true)}
      style={{ objectPosition: focus, ...style }}
    />
  );
}
