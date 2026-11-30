import type { CSSProperties, SVGProps } from 'react';

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export const ArrowRight = ({ sw = 2, ...p }: SVGProps<SVGSVGElement> & { sw?: number }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth={sw} {...base} {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const ArrowLeft = (p: SVGProps<SVGSVGElement>) => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth={1.8} {...base} {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const BagIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth={1.6} {...base} {...p}>
    <path d="M5 8h14l-1 12H6L5 8z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

export const ChatIcon = ({ size = 18, color = 'currentColor', sw = 1.6 }: { size?: number; color?: string; sw?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...base} stroke={color} strokeWidth={sw}>
    <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" />
  </svg>
);

export const TruckIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" {...base} stroke="#D8B67A" strokeWidth={1.5}>
    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="18" r="1.8" />
    <circle cx="17" cy="18" r="1.8" />
  </svg>
);

export const CardIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" {...base} stroke="#D8B67A" strokeWidth={1.5}>
    <rect x="3" y="6" width="18" height="13" rx="2" />
    <path d="M3 10h18M7 15h3" />
  </svg>
);

export const Sparkle = ({ fill = '#F6E3B4', style }: { fill?: string; style?: CSSProperties }) => (
  <svg className="jk-twinkle" viewBox="0 0 24 24" aria-hidden="true" style={{ position: 'absolute', ...style }}>
    <path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" fill={fill} />
  </svg>
);
