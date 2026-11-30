import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';
const KEY = 'jk-motion';

/**
 * Visitors who set "reduce motion" on their phone or computer get a calm site: no splash screen,
 * no zooming, only gentle fades. That is the right default, but it also hides the animations from
 * the owner when they try the site on their own phone.
 *
 * Opening the site with ?motion on the end of the address (for example through an ngrok link)
 * switches the animations on for that browser tab, whatever the device setting says. Nobody gets
 * this unless they ask for it. (index.html has the same check for the boot screen.)
 */
const FORCED = (() => {
  if (typeof window === 'undefined') return false;
  const asked = /[?&]motion\b/.test(window.location.search);
  try {
    if (asked) sessionStorage.setItem(KEY, '1');
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return asked; // storage blocked: it still works until the page is reloaded without the flag
  }
})();

export const prefersReducedMotion = () =>
  !FORCED && typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(QUERY).matches;

export function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = () => setReduce(!FORCED && mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduce;
}
