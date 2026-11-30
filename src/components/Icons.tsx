import type { SVGProps } from 'react';

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
};

/** A speech bubble with a phone inside: the "chat on WhatsApp" button icon. */
export const ChatIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth={1.8} {...base} {...p}>
    <path d="M20.5 11.8a8.3 8.3 0 0 1-12.3 7.2L3.5 20.5l1.6-4.5a8.3 8.3 0 1 1 15.4-4.2Z" />
    <path d="M9 8.6c0 3.7 2.9 6.6 6.6 6.6l1.2-1.6-2.1-1-1 .9c-.9-.4-1.7-1.2-2.1-2.1l.9-1-1-2.1L9 8.6Z" />
  </svg>
);

export const ChevronLeft = (p: SVGProps<SVGSVGElement>) => (
  <svg width="20" height="20" viewBox="0 0 24 24" strokeWidth={2} {...base} {...p}>
    <path d="M14.5 5.5 8 12l6.5 6.5" />
  </svg>
);
