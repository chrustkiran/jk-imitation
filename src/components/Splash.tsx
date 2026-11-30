import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT, EASE_ZOOM } from '../motion';
import { HERO_PHOTO, photoUrl } from '../data/photos';
import { BRAND, SHOP } from '../data/shop';
import { prefersReducedMotion } from '../usePrefersReducedMotion';

/**
 * The splash screen: the shop's own necklace builds itself. Four pieces of the real photo swing
 * in and lock together, light runs across the gold, a "JK" maker's hallmark is stamped, and the
 * rest of the name rises into place beside it. Then the screen parts to show the shop.
 *
 * When it plays is set by `SHOP.splash` in src/data/shop.ts ('always' by default). It can be
 * skipped with a tap, and it is never shown to visitors who asked for reduced motion.
 * Add ?splash to the address to see it even when it is set to 'once'.
 */

const KEY = 'jk-splash-seen';
const NECKLACE = photoUrl('n1') ?? '';

function shouldPlaySplash(): boolean {
  if (SHOP.splash === 'off' || !NECKLACE || prefersReducedMotion()) return false;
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
  shine: 1.95, // light runs across the finished necklace
  stamp: 2.7, // the maker's hallmark
  name: 3.05, // the rest of the name rises in
  sub: 3.9, // the line under it
  hold: 0.5, // how long the finished screen is held before it opens
};

// The rest of the name rises in letter by letter; the whole word always takes about the same time.
const LETTERS = [...BRAND.word];
const LETTER_STEP = Math.min(0.07, 0.45 / Math.max(1, LETTERS.length - 1));

// The photo is cut into four pieces where the necklace really joins together (percentages of
// the photo). The pieces overlap by a hair so no seam shows once they have locked into place.
const PARTS = [
  { key: 'left', at: 0.25, clip: 'polygon(0% 0%, 40.4% 0%, 40.4% 100%, 0% 100%)', from: { x: -80, y: -46, rotate: -16 }, pivot: [0.402, 0.392] },
  { key: 'right', at: 0.5, clip: 'polygon(63.4% 0%, 100% 0%, 100% 100%, 63.4% 100%)', from: { x: 80, y: -46, rotate: 16 }, pivot: [0.636, 0.402] },
  { key: 'center', at: 0.78, clip: 'polygon(40% 0%, 63.8% 0%, 63.8% 59.6%, 40% 59.6%)', from: { x: 0, y: -120, rotate: 0 }, pivot: [0.52, 0.45] },
  // The pendant drops in tilted and swings, like it is hanging from a bail
  { key: 'drop', at: 1.05, clip: 'polygon(0% 59.3%, 100% 59.3%, 100% 100%, 0% 100%)', from: { x: 0, y: -170, rotate: 16 }, pivot: [0.519, 0.59] },
] as const;

// A spark where each piece meets the next, as it clicks into place (percentages of the photo)
const JOINTS = [
  { x: 40.2, y: 39.2, at: 1.2 },
  { x: 63.6, y: 40.2, at: 1.25 },
  { x: 51.9, y: 59, at: 1.62 },
];

// Glints on the crystals as the light passes, left to right
const GLINTS = [
  { x: 22, y: 26, at: T.shine + 0.05, size: 20 },
  { x: 45, y: 50, at: T.shine + 0.28, size: 22 },
  { x: 52, y: 68, at: T.shine + 0.42, size: 26 },
  { x: 58, y: 47, at: T.shine + 0.5, size: 20 },
  { x: 77, y: 25, at: T.shine + 0.72, size: 20 },
];

// The shadow under the necklace tightens as the pieces come down to rest on the surface.
const SHADOW_HIGH = 'drop-shadow(0px 34px 20px rgba(110, 50, 60, 0.12))';
const SHADOW_LOW = 'drop-shadow(0px 9px 7px rgba(110, 50, 60, 0.3))';

const STAR = 'M12 0C12.8 7 17 11.2 24 12 17 12.8 12.8 17 12 24 11.2 17 7 12.8 0 12 7 11.2 11.2 7 12 0Z';

/** A four-point glint that flares once and goes. */
function Glint({ x, y, at, size, ring }: { x: number; y: number; at: number; size: number; ring?: boolean }) {
  return (
    <span className="splash__glint" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}>
      {ring && (
        <motion.span
          className="splash__ring"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 2.6, opacity: [0, 0.9, 0] }}
          transition={{ delay: at, duration: 0.7, ease: EASE_OUT }}
        />
      )}
      <motion.svg
        viewBox="0 0 24 24"
        initial={{ scale: 0, rotate: 0, opacity: 0 }}
        animate={{ scale: [0, 1.1, 0.85, 0], rotate: [0, 0, 25, 60], opacity: [0, 1, 1, 0] }}
        transition={{ delay: at, duration: 0.8, times: [0, 0.3, 0.65, 1] }}
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <path d={STAR} fill="#FFFFFF" />
      </motion.svg>
    </span>
  );
}

export function Splash({ onOpen, onDone }: { onOpen: () => void; onDone: () => void }) {
  const [storyDone, setStoryDone] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [exiting, setExiting] = useState(false);

  // The plain boot screen in index.html has done its job: this one takes over from here.
  useEffect(() => {
    document.getElementById('boot')?.remove();
  }, []);

  // The splash covers real loading: wait for the fonts and the main photos, but never long.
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
    Promise.race([Promise.all([load(NECKLACE), load(HERO_PHOTO), fonts]).then(() => undefined), cap]).then(() => alive && setAssetsReady(true));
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

  // Open when the story is over and the page is ready (or at once if skipped).
  useEffect(() => {
    if (exiting) return;
    if (skipped || (storyDone && assetsReady)) {
      setExiting(true);
      onOpen();
    }
  }, [exiting, skipped, storyDone, assetsReady, onOpen]);

  return (
    <div className="splash" role="status" aria-label={`Loading ${SHOP.name}`} onClick={() => setSkipped(true)}>
      {/* The two halves of the curtain. They part, top and bottom, to show the shop. */}
      <motion.div
        className="splash__half splash__half--top"
        initial={false}
        animate={{ y: exiting ? '-101%' : '0%' }}
        transition={{ delay: exiting ? 0.35 : 0, duration: 0.85, ease: EASE_ZOOM }}
        onAnimationComplete={() => exiting && onDone()}
      />
      <motion.div
        className="splash__half splash__half--bottom"
        initial={false}
        animate={{ y: exiting ? '101%' : '0%' }}
        transition={{ delay: exiting ? 0.35 : 0, duration: 0.85, ease: EASE_ZOOM }}
      />
      <motion.div
        className="splash__seam"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: exiting ? 1 : 0 }}
        transition={{ duration: 0.35, ease: EASE_OUT }}
      />

      <motion.div
        className="splash__scene"
        initial={{ opacity: 1, scale: 1 }}
        animate={{ opacity: exiting ? 0 : 1, scale: exiting ? 1.03 : 1 }}
        transition={{ duration: 0.35 }}
        aria-hidden="true"
      >
        <div className="splash__stage">
          <div className="splash__plate">
            <motion.div
              className="splash__parts"
              initial={{ filter: SHADOW_HIGH }}
              animate={{ filter: SHADOW_LOW }}
              transition={{ delay: 0.3, duration: 1.5, ease: EASE_OUT }}
            >
              {PARTS.map((p) => (
                <motion.img
                  key={p.key}
                  className="splash__part"
                  src={NECKLACE}
                  alt=""
                  draggable={false}
                  initial={{ ...p.from, opacity: 0 }}
                  animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                  transition={{
                    delay: p.at,
                    type: 'spring',
                    stiffness: p.key === 'drop' ? 70 : 110,
                    damping: p.key === 'drop' ? 7 : 14,
                    mass: 0.9,
                    opacity: { delay: p.at, duration: 0.2 },
                  }}
                  style={{ clipPath: p.clip, originX: p.pivot[0], originY: p.pivot[1] }}
                />
              ))}
            </motion.div>

            {/* Light runs across the gold: a highlight, cut to the shape of the necklace */}
            <motion.div
              className="splash__shine"
              initial={{ backgroundPosition: '100% 0%' }}
              animate={{ backgroundPosition: '0% 0%' }}
              transition={{ delay: T.shine, duration: 0.95, ease: 'easeInOut' }}
              style={{ WebkitMaskImage: `url(${NECKLACE})`, maskImage: `url(${NECKLACE})` }}
            />

            {JOINTS.map((j) => (
              <Glint key={`${j.x}-${j.y}`} x={j.x} y={j.y} at={j.at} size={34} ring />
            ))}
            {GLINTS.map((g) => (
              <Glint key={`${g.x}-${g.y}`} x={g.x} y={g.y} at={g.at} size={g.size} />
            ))}
          </div>
        </div>

        <div className="splash__sign">
          <div className="splash__lockup">
            {/* The maker's hallmark, pressed in straight */}
            <div className="splash__markwrap">
              <motion.span
                className="mark splash__stamp"
                initial={{ opacity: 0, scale: 1.8, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: T.stamp, duration: 0.22, ease: [0.2, 0.9, 0.3, 1] }}
              >
                {BRAND.mark}
              </motion.span>
              <motion.span
                className="splash__impact"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1.7, opacity: [0, 0.55, 0] }}
                transition={{ delay: T.stamp + 0.18, duration: 0.6, ease: EASE_OUT }}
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
          <motion.p
            className="splash__sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: T.sub, duration: 0.5 }}
          >
            {SHOP.descriptor}
          </motion.p>
          {/* Marks the end of the story, after a short pause on the finished screen */}
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: T.sub + 0.5 + T.hold, duration: 0.01 }}
            onAnimationComplete={() => setStoryDone(true)}
          />
        </div>
      </motion.div>

      <motion.button
        type="button"
        className="splash__skip"
        initial={{ opacity: 0 }}
        animate={{ opacity: exiting ? 0 : 1 }}
        transition={{ delay: exiting ? 0 : 0.8, duration: 0.4 }}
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
