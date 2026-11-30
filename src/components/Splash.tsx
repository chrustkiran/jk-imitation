import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT, EASE_ZOOM } from '../motion';
import { HERO_PHOTO } from '../data/photos';
import { BRAND, SHOP } from '../data/shop';
import { prefersReducedMotion } from '../usePrefersReducedMotion';

/**
 * The splash screen: the whole screen is one gemstone.
 *
 * On dark velvet the cut of a brilliant is drawn in fine gold lines, centre first. Then the stone is
 * "polished": its facets fill with pink and gold, one ring after another. A ray of light runs
 * around it, the shop's hallmark is stamped on the table (the flat top) of the stone, and the name
 * rises in beside it. Then the stone breaks along its facets: every piece flies outward and away,
 * and the shop is there behind it.
 *
 * When it plays is set by `SHOP.splash` in src/data/shop.ts ('always' by default). It can be
 * skipped with a tap, and it is never shown to visitors who asked for reduced motion.
 * Add ?splash to the address to see it even when it is set to 'once'.
 */

const KEY = 'jk-splash-seen';

function shouldPlaySplash(): boolean {
  if (SHOP.splash === 'off' || prefersReducedMotion()) return false;
  const forced = /[?&]splash\b/.test(window.location.search);
  if (SHOP.splash === 'always' || forced) return true;
  try {
    if (sessionStorage.getItem(KEY)) return false;
    sessionStorage.setItem(KEY, '1');
  } catch {
    /* storage blocked: just play it */
  }
  return true;
}

/** Decided once when the app loads (StrictMode-safe). */
export const PLAY_SPLASH = shouldPlaySplash();

// ---- The timeline (seconds) ---------------------------------------------

const T = {
  draw: 0.2, // the lines of the cut are drawn, centre first
  fill: 0.8, // the facets are filled
  sweep: 2.1, // a ray of light runs round the stone
  mark: 2.45, // the hallmark is stamped on the table
  name: 2.8, // the rest of the name rises in
  sub: 3.6, // the line under it
  hold: 0.45, // how long the finished stone is held before it breaks
};
/** How long each piece takes to fly off once the stone breaks (seconds). */
const BREAK_S = 0.95;
/** The longest wait before a piece starts to fly (the outer pieces go last). */
const BREAK_LAG_S = 0.32;

// ---- The stone ---------------------------------------------------------------------------

type Pt = [number, number];
const RAD = Math.PI / 180;
/** A point on a circle round the middle: 0 degrees is straight up, going clockwise. */
const pt = (r: number, deg: number): Pt => [r * Math.sin(deg * RAD), -r * Math.cos(deg * RAD)];
const outline = (...pts: Pt[]) => 'M' + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L') + ' Z';

// A round brilliant seen from above, in a square 200 units wide with the middle at 0,0. The rings of
// the cut, from the centre out: the table, the star facets, the kites, the girdle, and the rest of the
// screen (cut in plain triangles so the stone covers every corner).
const R_TABLE = 26;
const R_STAR = 46;
const R_GIRDLE = 74;
const R_FAR = 170;
const tableAt = (i: number) => pt(R_TABLE, i * 45);
const starAt = (i: number) => pt(R_STAR, 22.5 + i * 45);
const girdleAt = (i: number) => pt(R_GIRDLE, i * 45);
const farAt = (i: number) => pt(R_FAR, i * 45);

interface Facet {
  key: string;
  d: string;
  fill: string;
  ring: number;
  draw: number;
  fillAt: number;
  sweep: number;
  /** Where it flies when the stone breaks. */
  out: { x: number; y: number; rotate: number; scale: number; lag: number };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
// Light falls from the top left: facets facing it are pale champagne, the others deepen to rose.
const LIGHT_FROM = 315;
const DEEP = [196, 138, 142];
const PALE = [255, 247, 236];
const GOLD = [231, 203, 148];
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + ((b[i] ?? v) - v) * t));
const css = (c: number[]) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;

function buildFacets(): Facet[] {
  const raw: { ring: number; pts: Pt[] }[] = [{ ring: 0, pts: Array.from({ length: 8 }, (_, i) => tableAt(i)) }];
  for (let i = 0; i < 8; i++) raw.push({ ring: 1, pts: [tableAt(i), tableAt(i + 1), starAt(i)] });
  for (let i = 0; i < 8; i++) raw.push({ ring: 2, pts: [tableAt(i), starAt(i - 1), girdleAt(i), starAt(i)] });
  for (let i = 0; i < 8; i++) raw.push({ ring: 3, pts: [starAt(i), girdleAt(i), girdleAt(i + 1)] });
  for (let i = 0; i < 8; i++) {
    raw.push({ ring: 4, pts: [girdleAt(i), girdleAt(i + 1), farAt(i + 1)] });
    raw.push({ ring: 4, pts: [girdleAt(i), farAt(i + 1), farAt(i)] });
  }

  return raw.map(({ ring, pts }, idx) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    const angle = (Math.atan2(cx, -cy) / RAD + 360) % 360;
    const turn = angle / 360;

    let b = 0.5 + 0.5 * Math.cos((angle - LIGHT_FROM) * RAD);
    if (ring === 0) b = 0.95;
    b = clamp(b * 0.85 + 0.1 - [0, 0.04, 0, 0.1, 0.2][ring]! + (((idx * 37) % 9) / 9) * 0.1, 0, 1);
    let color = mix(DEEP, PALE, b);
    if (ring === 2) color = mix(color, GOLD, 0.28);

    const len = Math.hypot(cx, cy) || 1;
    const dist = 40 + ring * 34;
    const spin = (idx % 2 ? 1 : -1) * (5 + ring * 3 + (idx % 3) * 2);
    return {
      key: `f${idx}`,
      d: outline(...pts),
      fill: css(color),
      ring,
      draw: T.draw + ring * 0.17 + turn * 0.22,
      fillAt: T.fill + ring * 0.2 + turn * 0.25,
      sweep: T.sweep + turn * 1.1 + ring * 0.03,
      out:
        ring === 0
          ? { x: 0, y: 0, rotate: 0, scale: 1.9, lag: 0 }
          : { x: (cx / len) * dist, y: (cy / len) * dist, rotate: spin, scale: 1.1, lag: ring * 0.06 + (idx % 4) * 0.02 },
    };
  });
}

const FACETS = buildFacets();

// Sparkles that flare as the ray of light passes: ring radius, angle, size.
const SPARKS: [number, number, number][] = [
  [R_STAR, 22.5, 6],
  [R_GIRDLE, 90, 8],
  [R_TABLE, 225, 5],
  [R_GIRDLE, 200, 7],
  [R_STAR, 292.5, 6],
  [R_GIRDLE, 330, 8],
  [R_TABLE, 135, 5],
  [R_STAR, 157.5, 7],
];
/** A four-point star with a radius of 1, centred on 0,0. */
const STAR = 'M0 -1 C.08 -.32 .32 -.08 1 0 C.32 .08 .08 .32 0 1 C-.08 .32 -.32 .08 -1 0 C-.32 -.08 -.08 -.32 0 -1Z';

const ROTATE_ORIGIN = { transformBox: 'fill-box', transformOrigin: 'center' } as const;

/** One facet of the stone: its lines are drawn, it is filled, the ray of light crosses it, and later it flies off. */
function FacetShape({ f, breaking }: { f: Facet; breaking: boolean }) {
  return (
    <motion.g
      style={ROTATE_ORIGIN}
      initial={false}
      animate={breaking ? { x: f.out.x, y: f.out.y, rotate: f.out.rotate, scale: f.out.scale, opacity: 0 } : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
      transition={breaking ? { duration: BREAK_S, delay: f.out.lag, ease: [0.45, 0, 0.75, 0.3] } : { duration: 0 }}
    >
      <motion.path d={f.d} fill={f.fill} initial={{ fillOpacity: 0 }} animate={{ fillOpacity: 1 }} transition={{ delay: f.fillAt, duration: 0.8, ease: 'easeOut' }} />
      <motion.path d={f.d} fill="#FFFFFF" initial={{ fillOpacity: 0 }} animate={{ fillOpacity: [0, 0.78, 0] }} transition={{ delay: f.sweep, duration: 0.6, times: [0, 0.35, 1] }} />
      <motion.path
        d={f.d}
        fill="none"
        stroke="#C9A45C"
        strokeWidth={0.32}
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        initial={{ strokeDashoffset: 1 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ delay: f.draw, duration: 0.75, ease: 'easeInOut' }}
      />
    </motion.g>
  );
}

// The rest of the name rises in letter by letter; the whole word always takes about the same time.
const LETTERS = [...BRAND.word];
const LETTER_STEP = Math.min(0.07, 0.45 / Math.max(1, LETTERS.length - 1));

export function Splash({ onOpen, onDone }: { onOpen: () => void; onDone: () => void }) {
  const [storyDone, setStoryDone] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [breaking, setBreaking] = useState(false);

  // The plain boot screen in index.html has done its job: this one takes over from here.
  useEffect(() => {
    document.getElementById('boot')?.remove();
  }, []);

  // The splash covers real loading: wait for the fonts and the main photo, but never long.
  useEffect(() => {
    let alive = true;
    const load = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
      });
    const fonts = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();
    const cap = new Promise<void>((resolve) => window.setTimeout(resolve, 5000));
    Promise.race([Promise.all([load(HERO_PHOTO), fonts]).then(() => undefined), cap]).then(() => alive && setAssetsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  // Skip with Escape, Enter or Space.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') setSkipped(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The stone breaks when the story is over and the page is ready (or at once if skipped). The shop starts to appear as it does.
  useEffect(() => {
    if (breaking) return;
    if (skipped || (storyDone && assetsReady)) {
      setBreaking(true);
      onOpen();
    }
  }, [breaking, skipped, storyDone, assetsReady, onOpen]);

  // Once the last piece has gone, the splash is removed.
  useEffect(() => {
    if (!breaking) return;
    const t = window.setTimeout(onDone, (BREAK_LAG_S + BREAK_S) * 1000 + 150);
    return () => window.clearTimeout(t);
  }, [breaking, onDone]);

  return (
    <div className="splash" role="status" aria-label={`Loading ${SHOP.name}`} onClick={() => setSkipped(true)}>
      {/* Dark velvet: it is only the backdrop for the lines being drawn, and is gone as the stone breaks */}
      <motion.div className="splash__bg" animate={{ opacity: breaking ? 0 : 1 }} transition={{ duration: 0.4, delay: breaking ? 0.1 : 0 }} />

      {/* The stone fills the screen, slowly settling toward you; as it breaks it is pushed through */}
      <motion.svg
        className="splash__gem"
        viewBox="-100 -100 200 200"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        initial={{ scale: 1.12 }}
        animate={{ scale: breaking ? 1.3 : 1 }}
        transition={breaking ? { duration: 1.25, ease: EASE_ZOOM } : { duration: 3.4, ease: EASE_OUT }}
      >
        <defs>
          <radialGradient id="splash-halo">
            <stop offset="0" stopColor="#FFF1B8" stopOpacity="0.95" />
            <stop offset="1" stopColor="#FFF1B8" stopOpacity="0" />
          </radialGradient>
        </defs>
        {FACETS.map((f) => (
          <FacetShape key={f.key} f={f} breaking={breaking} />
        ))}
        {SPARKS.map(([r, deg, size]) => {
          const [x, y] = pt(r, deg);
          const delay = T.sweep + (deg / 360) * 1.1;
          return (
            <g key={`${r}-${deg}`} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${size})`}>
              <motion.g
                style={ROTATE_ORIGIN}
                initial={{ scale: 0, rotate: 0, opacity: 0 }}
                animate={{ scale: [0, 1.2, 0.8, 0], rotate: [0, 0, 30, 70], opacity: [0, 1, 1, 0] }}
                transition={{ delay, duration: 0.95, times: [0, 0.3, 0.65, 1] }}
              >
                <circle r="1.7" fill="url(#splash-halo)" />
                <path d={STAR} fill="#FFFFFF" />
              </motion.g>
            </g>
          );
        })}
      </motion.svg>

      {/* A soft shadow toward the edges, so the stone has depth */}
      <motion.div className="splash__veil" initial={{ opacity: 0 }} animate={{ opacity: breaking ? 0 : 1 }} transition={{ duration: breaking ? 0.4 : 1.6, delay: breaking ? 0 : T.fill + 0.8 }} />

      <motion.div className="splash__center" initial={false} animate={{ opacity: breaking ? 0 : 1, scale: breaking ? 1.12 : 1 }} transition={{ duration: 0.4 }}>
        {/* A burst of light as the hallmark lands */}
        <motion.span aria-hidden="true" className="splash__flare" initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: 1.15, opacity: [0, 1, 0] }} transition={{ delay: T.mark, duration: 1, ease: EASE_OUT }} />

        <div className="splash__sign" aria-hidden="true">
          <div className="splash__lockup">
            {/* The maker's hallmark, pressed in straight */}
            <div className="splash__markwrap">
              <motion.span
                className="mark splash__stamp"
                initial={{ opacity: 0, scale: 1.8, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: T.mark, duration: 0.22, ease: [0.2, 0.9, 0.3, 1] }}
              >
                {BRAND.mark}
              </motion.span>
              <motion.span
                className="splash__impact"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.7, opacity: [0, 0.55, 0] }}
                transition={{ delay: T.mark + 0.18, duration: 0.6, ease: EASE_OUT }}
              />
            </div>

            {/* The rest of the name: each letter rises into place from behind a line */}
            <p className="splash__word">
              {LETTERS.map((ch, i) => (
                <span key={i} className="splash__letter">
                  <motion.span
                    className="splash__glyph"
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ delay: T.name + i * LETTER_STEP, duration: 0.55, ease: EASE_OUT }}
                  >
                    {ch === ' ' ? ' ' : ch}
                  </motion.span>
                </span>
              ))}
            </p>
          </div>
          <motion.p className="splash__sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: T.sub, duration: 0.5 }}>
            {SHOP.descriptor}
          </motion.p>
          {/* Marks the end of the story, after a short pause on the finished stone */}
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: T.sub + 0.5 + T.hold, duration: 0.01 }}
            onAnimationComplete={() => setStoryDone(true)}
          />
        </div>
      </motion.div>

      {/* A burst of light as the stone breaks */}
      <motion.span
        aria-hidden="true"
        className="splash__flare splash__flare--break"
        initial={{ scale: 0.3, opacity: 0 }}
        animate={breaking ? { scale: 3.2, opacity: [0, 0.9, 0] } : { scale: 0.3, opacity: 0 }}
        transition={{ duration: 1, ease: EASE_OUT }}
      />

      <motion.button
        type="button"
        className="splash__skip"
        initial={{ opacity: 0 }}
        animate={{ opacity: breaking ? 0 : 1 }}
        transition={{ delay: breaking ? 0 : 0.8, duration: 0.4 }}
        onClick={(e) => {
          e.stopPropagation();
          setSkipped(true);
        }}
      >
        Skip
      </motion.button>
    </div>
  );
}
