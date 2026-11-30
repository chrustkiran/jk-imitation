import type { CSSProperties } from 'react';

interface Props {
  src: string;
  pos: string;
  s: number;
  alt: string;
  style?: CSSProperties;
  className?: string;
  eager?: boolean;
}

/** A photo cropped to a close-up: object-position + scale from the same point. */
export function CropImage({ src, pos, s, alt, style, className = 'crop-img', eager }: Props) {
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={{ objectPosition: pos, transformOrigin: pos, transform: `scale(${s})`, ...style }}
    />
  );
}
