import { useEffect } from 'react';
import { prefersReducedMotion } from '../usePrefersReducedMotion';

const KEY = 'jk-intro-seen';

/** Play the monogram intro once per browser session (never with reduced motion). */
function shouldPlayIntro(): boolean {
  if (prefersReducedMotion()) return false;
  try {
    if (sessionStorage.getItem(KEY)) return false;
    sessionStorage.setItem(KEY, '1');
  } catch {
    /* storage blocked: just play it */
  }
  return true;
}

/** Decided once when the app loads (StrictMode-safe). */
export const PLAY_INTRO = shouldPlayIntro();

export function Intro({ onDone }: { onDone: () => void }) {
  // Remove the overlay once its 2.3s animation has finished.
  useEffect(() => {
    const t = window.setTimeout(onDone, 2400);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <div
      className="jk-intro"
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        background: '#15110E',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div className="jk-intro-mark" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <span style={{ fontFamily: "'Bodoni Moda', serif", fontSize: 120, fontWeight: 500, lineHeight: 1, color: '#D8B67A' }}>JK</span>
        <span style={{ fontSize: 12, letterSpacing: '0.4em', color: '#CDB78D', textAlign: 'center', padding: '0 16px' }}>
          WESTERN IMITATION JEWELLERIES
        </span>
      </div>
    </div>
  );
}
