import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { motion, useMotionValue, useSpring, type TargetAndTransition } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { CATEGORIES, PRODUCTS } from './data/products';
import { Header } from './components/Header';
import { ScreenContext, useScreenState } from './components/ScreenContext';
import { PLAY_SPLASH, Splash } from './components/Splash';
import { HomeScreen } from './screens/HomeScreen';
import { CollectionScreen } from './screens/CollectionScreen';
import { ProductScreen } from './screens/ProductScreen';
import { EASE_SOFT, EASE_ZOOM } from './motion';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type View = 'home' | 'collection' | 'product';
const LEVEL: Record<View, number> = { home: 0, collection: 1, product: 2 };
const CENTER = '50% 50%';

export interface GoOptions {
  replace?: boolean;
  /** Keep the current scroll position (used by the filter buttons). */
  keepScroll?: boolean;
  /** Arrive at the very top of the home page, not wherever it was left (the Home button and the logo). */
  top?: boolean;
}
export type Go = (to: string, e?: MouseEvent<HTMLElement>, opts?: GoOptions) => void;
/** Scroll the home page to a section ("how", "contact"), going there first if needed. */
export type GoSection = (id: string, e?: MouseEvent<HTMLElement>) => void;

interface Route {
  view: View;
  cat: string;
  id: string;
}

function parseRoute(pathname: string): Route {
  const col = pathname.match(/^\/collection\/([^/]+)\/?$/);
  if (col) {
    const slug = decodeURIComponent(col[1]);
    const cat = CATEGORIES.some((c) => c.slug === slug) ? slug : 'all';
    return { view: 'collection', cat, id: '' };
  }
  const prod = pathname.match(/^\/product\/([^/]+)\/?$/);
  if (prod && PRODUCTS.some((p) => p.id === prod[1])) return { view: 'product', cat: '', id: prod[1] };
  return { view: 'home', cat: '', id: '' };
}

/** Distance from the top of a scroll container to an element, ignoring any zoom applied to the screen. */
function offsetWithin(el: HTMLElement, scroller: HTMLElement): number {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== scroller) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}

/** How long a screen takes to zoom away; it is hidden once this has passed (seconds). */
const ZOOM_S = 0.95;
const FADE_S = 0.35;

/**
 * The approved design's screen(): every screen is stacked. The current one sits at
 * scale(1); screens above it are zoomed in past the camera, screens below shrink away.
 */
function screenTarget(name: View, current: View, reduce: boolean): TargetAndTransition {
  const d = LEVEL[name] - LEVEL[current];
  if (reduce) {
    // No zoom: a plain cross-fade.
    const fade = { scale: { duration: 0 }, opacity: { duration: FADE_S, ease: EASE_SOFT } };
    return d === 0 ? { scale: 1, opacity: 1, transition: fade } : { scale: 1, opacity: 0, transition: fade };
  }
  const zoom = { duration: ZOOM_S, ease: EASE_ZOOM };
  if (d === 0) {
    return { scale: 1, opacity: 1, transition: { scale: zoom, opacity: { duration: 0.55, delay: 0.2, ease: EASE_SOFT } } };
  }
  return {
    scale: d < 0 ? 2.6 : 0.35,
    opacity: 0,
    transition: { scale: zoom, opacity: { duration: 0.45, ease: EASE_SOFT } },
  };
}

interface ScreenProps {
  name: View;
  current: View;
  origin: string;
  reduce: boolean;
  /** True while the splash screen covers the page: reveals wait. */
  hold: boolean;
  /** Told how far down the page is scrolled, while this is the screen on show (drives the line under the header). */
  onProgress: (el: HTMLElement) => void;
  domRef: RefObject<HTMLDivElement>;
  children: ReactNode;
}

/** One stacked, scrollable screen. Its zoom and fade are driven by Framer Motion. */
function Screen({ name, current, origin, reduce, hold, onProgress, domRef, children }: ScreenProps) {
  const active = name === current;
  const scope = useScreenState(domRef, active, reduce, hold);

  // A screen that has zoomed away switches to `visibility: hidden` so it can't be focused or
  // clicked. It stays visible while it zooms out and becomes visible the moment it is current
  // again. (Done here rather than with Framer Motion's transitionEnd, which proved unreliable
  // for a screen's first hide.)
  const [gone, setGone] = useState(!active);
  useEffect(() => {
    if (active) {
      setGone(false);
      return;
    }
    const t = window.setTimeout(() => setGone(true), (reduce ? FADE_S : ZOOM_S) * 1000);
    return () => window.clearTimeout(t);
  }, [active, reduce]);

  return (
    <motion.div
      ref={domRef}
      className="screen"
      tabIndex={-1}
      style={{ transformOrigin: origin, visibility: !active && gone ? 'hidden' : 'visible' }}
      initial={false}
      animate={screenTarget(name, current, reduce)}
      onScroll={(e) => {
        if (active) onProgress(e.currentTarget);
      }}
    >
      <ScreenContext.Provider value={scope}>
        <main>{children}</main>
      </ScreenContext.Provider>
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const reduce = usePrefersReducedMotion();
  const route = parseRoute(location.pathname);

  const rootRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const prodRef = useRef<HTMLDivElement>(null);

  // Tap point recorded on click, applied when the URL changes.
  const pendingOrigin = useRef<string | null>(null);
  // A home-page section to scroll to once the home screen is showing.
  const pendingSection = useRef<string | null>(null);
  // Where each screen was zoomed in from, so going back lands in the same card.
  const originFor = useRef<Record<View, string>>({ home: CENTER, collection: CENTER, product: CENTER });
  const lastKey = useRef(location.key);

  const [nav, setNav] = useState<{ view: View; prev: View; origin: string }>({ view: route.view, prev: 'home', origin: CENTER });
  // Hidden screens keep showing what they last showed (so a zoom-out shows the right page).
  const [catSlug, setCatSlug] = useState(route.view === 'collection' ? route.cat : 'all');
  const [productId, setProductId] = useState(route.view === 'product' ? route.id : PRODUCTS[0].id);

  // The splash covers the page while it loads. `released` is when it starts to open and the
  // page may begin to animate in; `splashing` is until it has fully gone.
  const [splashing, setSplashing] = useState(PLAY_SPLASH);
  const [released, setReleased] = useState(!PLAY_SPLASH);
  const openPage = useCallback(() => setReleased(true), []);
  const endSplash = useCallback(() => setSplashing(false), []);
  // With no splash to play, the plain boot screen from index.html is not needed either.
  useEffect(() => {
    if (!PLAY_SPLASH) document.getElementById('boot')?.remove();
  }, []);

  // How far down the page on show is scrolled: a thin gold line under the header follows it.
  const progressRaw = useMotionValue(0);
  const progress = useSpring(progressRaw, { stiffness: 220, damping: 32, mass: 0.4 });
  const reportProgress = useCallback(
    (el: HTMLElement) => {
      const max = el.scrollHeight - el.clientHeight;
      progressRaw.set(max > 0 ? el.scrollTop / max : 0);
    },
    [progressRaw],
  );

  const scrollHome = useCallback(
    (id: string, smooth: boolean) => {
      const home = homeRef.current;
      const root = rootRef.current;
      const el = home?.querySelector<HTMLElement>(`#${id}`);
      if (!home || !root || !el) return;
      const headerH = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 72;
      home.scrollTo({ top: Math.max(0, offsetWithin(el, home) - headerH - 8), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    },
    [reduce],
  );

  // The approved design's go(): runs whenever the URL changes (clicks and browser back/forward).
  useLayoutEffect(() => {
    if (lastKey.current === location.key) return;
    lastKey.current = location.key;

    const cur = nav.view;
    const view = route.view;
    const forward = LEVEL[view] > LEVEL[cur];
    let origin = nav.origin;
    if (forward) {
      origin = pendingOrigin.current ?? originFor.current[view];
      originFor.current[view] = origin;
    } else if (LEVEL[view] < LEVEL[cur]) {
      origin = originFor.current[cur];
    }
    pendingOrigin.current = null;

    if (view === 'collection') setCatSlug(route.cat);
    if (view === 'product') setProductId(route.id);
    setNav({ view, prev: cur, origin });

    const keepScroll = (location.state as GoOptions | null)?.keepScroll;
    if ((forward || view === cur) && !keepScroll) {
      const el = view === 'collection' ? colRef.current : view === 'product' ? prodRef.current : null;
      if (el) el.scrollTop = 0;
    }
    // Arriving home from "How to order" / "Contact": have the page already at that section as it zooms in.
    if (view === 'home' && pendingSection.current) {
      scrollHome(pendingSection.current, false);
      pendingSection.current = null;
    } else if (view === 'home' && (location.state as GoOptions | null)?.top) {
      // The Home button means "start again": the page is put back at the top while it is still out of sight.
      if (homeRef.current) homeRef.current.scrollTop = 0;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  // The approved design's originFrom(): centre of the tapped element, relative to the root.
  const originFrom = (e?: MouseEvent<HTMLElement>): string | null => {
    const t = e?.currentTarget;
    const root = rootRef.current;
    if (!t || !root) return null;
    const r = t.getBoundingClientRect();
    const R = root.getBoundingClientRect();
    return `${Math.round(r.left + r.width / 2 - R.left)}px ${Math.round(r.top + r.height / 2 - R.top)}px`;
  };

  const pathRef = useRef(location.pathname);
  pathRef.current = location.pathname;

  const go: Go = useCallback(
    (to, e, opts) => {
      if (to === pathRef.current) {
        // Already there: the Home button still takes you to the top, smoothly.
        if (opts?.top && to === '/') homeRef.current?.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        return;
      }
      pendingOrigin.current = originFrom(e);
      navigate(to, {
        replace: opts?.replace,
        state: opts?.keepScroll || opts?.top ? { keepScroll: opts.keepScroll, top: opts.top } : null,
      });
    },
    [navigate, reduce],
  );

  const goSection: GoSection = useCallback(
    (id, e) => {
      if (pathRef.current === '/') {
        scrollHome(id, true);
        return;
      }
      pendingSection.current = id;
      go('/', e);
    },
    [go, scrollHome],
  );

  const back = useCallback(() => {
    const target: View = nav.prev === 'product' ? 'collection' : nav.prev;
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (nav.prev !== 'product' && idx > 0) navigate(-1);
    else navigate(target === 'home' ? '/' : `/collection/${catSlug}`);
  }, [nav.prev, catSlug, navigate]);

  // Keep the spacer under the fixed header equal to its real height (it wraps on phones), and keep
  // the header's content lined up with the page's: the screens have a scrollbar the header does
  // not, so the header leaves the same amount of room at its right edge.
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = headerRef.current;
    const root = rootRef.current;
    if (!h || !root) return;
    const sync = () => {
      root.style.setProperty('--header-h', `${h.offsetHeight}px`);
      const s = homeRef.current;
      if (s) root.style.setProperty('--sbw', `${s.offsetWidth - s.clientWidth}px`);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(h);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  const screens = { home: homeRef, collection: colRef, product: prodRef };

  // A different screen is now on show: the line shows how far down that one is.
  useEffect(() => {
    const el = screens[nav.view].current;
    if (el) reportProgress(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nav.view]);

  return (
    <div ref={rootRef} className="root">
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          screens[nav.view].current?.focus({ preventScroll: true });
        }}
      >
        Skip to content
      </a>

      <Header ref={headerRef} view={nav.view} go={go} goSection={goSection} appear={released} progress={progress} />

      <Screen name="home" current={nav.view} origin={nav.origin} reduce={reduce} hold={!released} onProgress={reportProgress} domRef={homeRef}>
        <HomeScreen go={go} goSection={goSection} />
      </Screen>

      <Screen name="collection" current={nav.view} origin={nav.origin} reduce={reduce} hold={!released} onProgress={reportProgress} domRef={colRef}>
        <CollectionScreen catSlug={catSlug} go={go} active={nav.view === 'collection'} />
      </Screen>

      <Screen name="product" current={nav.view} origin={nav.origin} reduce={reduce} hold={!released} onProgress={reportProgress} domRef={prodRef}>
        <ProductScreen productId={productId} prev={nav.prev} go={go} back={back} />
      </Screen>

      {splashing && <Splash onOpen={openPage} onDone={endSplash} />}
    </div>
  );
}
