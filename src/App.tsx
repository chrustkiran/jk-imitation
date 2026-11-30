import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CATEGORIES, PRODUCTS } from './data/products';
import { Header } from './components/Header';
import { Intro, PLAY_INTRO } from './components/Intro';
import { HomeScreen } from './screens/HomeScreen';
import { CollectionScreen } from './screens/CollectionScreen';
import { ProductScreen } from './screens/ProductScreen';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export type View = 'home' | 'collection' | 'product';
const LEVEL: Record<View, number> = { home: 0, collection: 1, product: 2 };
const CENTER = '50% 50%';

export interface GoOptions {
  replace?: boolean;
  /** Keep the current scroll position (used by the filter pills). */
  keepScroll?: boolean;
}
export type Go = (to: string, e?: MouseEvent<HTMLElement>, opts?: GoOptions) => void;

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

/** The approved design's screen(): every screen is stacked; the current one is at scale(1). */
function screenStyle(name: View, current: View, origin: string, reduce: boolean): CSSProperties {
  const d = LEVEL[name] - LEVEL[current];
  if (reduce) {
    return d === 0
      ? { transformOrigin: origin, transform: 'none', opacity: 1, visibility: 'visible', transition: 'opacity 0.35s ease, visibility 0s linear 0s' }
      : { transformOrigin: origin, transform: 'none', opacity: 0, visibility: 'hidden', transition: 'opacity 0.35s ease, visibility 0s linear 0.35s' };
  }
  const ease = 'transform 0.95s cubic-bezier(0.7, 0, 0.2, 1)';
  if (d === 0) {
    return { transformOrigin: origin, transform: 'scale(1)', opacity: 1, visibility: 'visible', transition: `${ease}, opacity 0.55s ease 0.2s, visibility 0s linear 0s` };
  }
  return {
    transformOrigin: origin,
    transform: d < 0 ? 'scale(2.6)' : 'scale(0.35)',
    opacity: 0,
    visibility: 'hidden',
    transition: `${ease}, opacity 0.45s ease, visibility 0s linear 0.95s`,
  };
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
  // Where each screen was zoomed in from, so going back lands in the same card.
  const originFor = useRef<Record<View, string>>({ home: CENTER, collection: CENTER, product: CENTER });
  const lastKey = useRef(location.key);

  const [nav, setNav] = useState<{ view: View; prev: View; origin: string }>({ view: route.view, prev: 'home', origin: CENTER });
  // Hidden screens keep showing what they last showed (so a zoom-out shows the right page).
  const [catSlug, setCatSlug] = useState(route.view === 'collection' ? route.cat : 'all');
  const [productId, setProductId] = useState(route.view === 'product' ? route.id : PRODUCTS[0].id);
  const [bag, setBag] = useState(0);
  const [introOn, setIntroOn] = useState(PLAY_INTRO);
  const skipIntroDelays = !PLAY_INTRO;
  const endIntro = useCallback(() => setIntroOn(false), []);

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
      if (to === pathRef.current) return;
      pendingOrigin.current = originFrom(e);
      navigate(to, { replace: opts?.replace, state: opts?.keepScroll ? { keepScroll: true } : null });
    },
    [navigate],
  );

  const back = useCallback(() => {
    const target: View = nav.prev === 'product' ? 'collection' : nav.prev;
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (nav.prev !== 'product' && idx > 0) navigate(-1);
    else navigate(target === 'home' ? '/' : `/collection/${catSlug}`);
  }, [nav.prev, catSlug, navigate]);

  const addToBag = useCallback(() => setBag((b) => b + 1), []);

  // Keep the spacer under the fixed header equal to its real height (it wraps on phones).
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = headerRef.current;
    const root = rootRef.current;
    if (!h || !root) return;
    const ro = new ResizeObserver(() => root.style.setProperty('--header-h', `${h.offsetHeight}px`));
    ro.observe(h);
    return () => ro.disconnect();
  }, []);

  const rootStyle = skipIntroDelays ? ({ '--io': '1.3s' } as CSSProperties) : undefined;

  return (
    <div ref={rootRef} className="root" style={rootStyle}>
      <Header ref={headerRef} bag={bag} go={go} />

      <div ref={homeRef} className="screen" style={screenStyle('home', nav.view, nav.origin, reduce)}>
        <HomeScreen go={go} reduce={reduce} />
      </div>

      <div ref={colRef} className="screen" style={screenStyle('collection', nav.view, nav.origin, reduce)}>
        <CollectionScreen catSlug={catSlug} go={go} active={nav.view === 'collection'} />
      </div>

      <div ref={prodRef} className="screen" style={screenStyle('product', nav.view, nav.origin, reduce)}>
        <ProductScreen productId={productId} prev={nav.prev} go={go} back={back} onAdd={addToBag} />
      </div>

      {introOn && <Intro onDone={endIntro} />}
    </div>
  );
}
