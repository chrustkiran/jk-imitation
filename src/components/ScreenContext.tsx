import { createContext, useContext, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

/**
 * What a screen tells the motion helpers inside it. The page is three stacked screens that
 * each scroll on their own, so reveals must watch the screen (not the window), and must
 * wait while a screen is hidden, still zooming in, or covered by the splash.
 */
export interface ScreenState {
  /** The screen's scroll container: the IntersectionObserver root for its reveals. */
  rootRef: RefObject<HTMLElement>;
  /** True while this screen is the one on show. */
  active: boolean;
  /** Current for long enough that the zoom has mostly landed, so reveals may start. */
  ready: boolean;
  /** The visitor asked for less motion: endless loops hold still. */
  reduce: boolean;
}

/** Outside any screen (header, overlays): always on, observed against the viewport. */
const STANDALONE: ScreenState = { rootRef: { current: null }, active: true, ready: true, reduce: false };

export const ScreenContext = createContext<ScreenState>(STANDALONE);
export const useScreen = () => useContext(ScreenContext);

/** How long a screen must be current before its content starts to reveal (ms). */
const ARRIVE_MS = 450;
/** With reduced motion there is no zoom to wait for, only a short cross-fade. */
const ARRIVE_MS_REDUCED = 120;

/**
 * `hold` keeps every reveal waiting (the splash screen is covering the page). When it lets
 * go, the screen that is showing starts at once; a screen reached later waits for its zoom.
 */
export function useScreenState(rootRef: RefObject<HTMLElement>, active: boolean, reduce: boolean, hold = false): ScreenState {
  const [ready, setReady] = useState(active && !hold);
  const firstRelease = useRef(hold);

  useEffect(() => {
    if (hold) {
      firstRelease.current = true;
      setReady(false);
      return;
    }
    if (!active) {
      firstRelease.current = false;
      setReady(false);
      return;
    }
    if (ready) {
      firstRelease.current = false;
      return;
    }
    const wait = firstRelease.current ? 0 : reduce ? ARRIVE_MS_REDUCED : ARRIVE_MS;
    firstRelease.current = false;
    const t = window.setTimeout(() => setReady(true), wait);
    return () => window.clearTimeout(t);
    // `ready` is left out on purpose: it only matters at the moment `active` or `hold` flips.
  }, [active, hold]);

  return useMemo(() => ({ rootRef, active, ready, reduce }), [rootRef, active, ready, reduce]);
}
