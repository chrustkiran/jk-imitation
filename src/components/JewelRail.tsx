import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { motion } from 'framer-motion';
import { EASE_OUT } from '../motion';
import { useScreen } from './ScreenContext';

/**
 * The jewellery window: pieces hang as pendants from a slim gold rod, each in the cut of a gem
 * (pear, oval, round, cushion, emerald, marquise) with a gold setting, claws and a bail, the way
 * a jeweller shows stones. Brush along the rod (or tap, on a phone) and the pendant under your
 * finger is lit by a spotlight, and its facets catch the light, while the others stay in shade. Pieces swing when they are touched,
 * can be dragged along the rail (they push their neighbours), and open on a second tap.
 *
 * The swinging is a small physics loop (a pendulum per piece, driven by how fast its hook moves),
 * not a canned animation, so no two touches look the same. The loop only runs while something is
 * moving. Everything else (the sparkle, the shine) is Framer Motion. With "reduce motion" on,
 * nothing swings: pieces stay still and the light simply switches.
 *
 * On a narrow screen the rail becomes a swipeable carousel with one piece in the light.
 */

export type GemShape = 'pear' | 'oval' | 'round' | 'cushion' | 'emerald' | 'marquise';

export interface RailPiece {
  id: string;
  name: string;
  image: string;
  /** The cut of the stone the photo is set in. */
  shape?: GemShape;
  /** How long its chain is, 0.6 (short) to 1.1 (long). Mixed lengths make the rail look hung by hand. */
  drop?: number;
  focus?: string;
  cutout?: boolean;
}

interface Props<T extends RailPiece> {
  items: T[];
  /** Accessible name of the whole display. */
  label: string;
  /** Called when a piece is opened (clicked, or tapped a second time). */
  onOpen: (item: T, e: MouseEvent<HTMLElement>) => void;
  /** What to write under the rail: the lit piece, or null when none is lit. */
  renderCaption: (item: T | null) => ReactNode;
  /** Light the pieces one by one until the visitor touches the rail. */
  autoplay?: boolean;
  /** Milliseconds each piece stays lit during autoplay. */
  interval?: number;
}

const ASPECT = 100 / 150; // width / height of a pendant (the stone is drawn in a box 100 wide and 150 tall)
const MAX_H = 230;
const MIN_WIDE_H = 128;
const CAROUSEL_H = 250;
const FIT = 1.2;
const SPREAD = 1.4;
const CORD = 0.5;
const REACH = 0.5;
const METRES = 0.5;
const GRAVITY = 9.8;
const DAMPING = 2;
const COUPLING = 0.15;
const MAX_SWING = 14;
const AMBIENT = 0.14;
const FADE = 0.12;
const SWAY = 24;
const NUDGE = 12;
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const at = (list: number[], i: number) => list[i] ?? 0;

interface Geo {
  h: number;
  w: number;
  width: number;
  carousel: boolean;
  barTop: number;
  barH: number;
  adapter: number;
  pivot: number;
  cords: number[];
  reach: number[];
  metres: number[];
  overlap: boolean[];
  foot: number;
  height: number;
  inset: number;
  min: number;
  max: number;
  beamW: number;
  poolW: number;
  poolH: number;
}

function geometry(h: number, width: number, carousel: boolean, drops: number[]): Geo {
  const w = Math.round(h * ASPECT);
  const barTop = 10;
  const barH = 8;
  const adapter = barH + 12;
  const pivot = barTop + adapter;
  const cords = drops.map((d) => Math.round(h * CORD * d));
  const reach = cords.map((c) => c + h * REACH);
  const metres = reach.map((r) => (r / h) * METRES);
  const overlap = cords.map((c, i) => i < cords.length - 1 && Math.abs(c - at(cords, i + 1)) < h * 0.9);
  const inset = carousel ? 0 : Math.max(8, Math.round(w * 0.1));
  const foot = w * 1.04;
  return {
    h, w, width, carousel, barTop, barH, adapter, pivot, cords, reach, metres, overlap, foot,
    height: Math.round(pivot + Math.max(0, ...cords) + h + 30),
    inset,
    min: inset + foot / 2,
    max: width - inset - foot / 2,
    beamW: w * 2.3,
    poolW: w * 2.4,
    poolH: h * 1.25,
  };
}

function restTargets(g: Geo, count: number, front: number | null, swipe: number) {
  if (g.carousel) {
    const gap = g.w * 1.12;
    const centre = front ?? 0;
    return Array.from({ length: count }, (_, i) => g.width / 2 + (i - centre) * gap + swipe);
  }
  const edge = Math.max(16, g.w * 0.3);
  const spacing = clamp((g.width - edge * 2) / Math.max(1, count), g.foot * 1.02, g.w * SPREAD);
  const start = (g.width - spacing * count) / 2 + spacing / 2;
  return Array.from({ length: count }, (_, i) => start + i * spacing);
}

interface Sim {
  x: number[]; vx: number[]; pv: number[]; tx: number[];
  swing: number[]; vswing: number[]; lit: number[]; tlit: number[];
  drag: number; dragX: number; grab: number; free: number; last: number; raf: number;
}

const emptySim = (): Sim => ({ x: [], vx: [], pv: [], tx: [], swing: [], vswing: [], lit: [], tlit: [], drag: -1, dragX: 0, grab: 0, free: 0, last: 0, raf: 0 });

/** Pieces share one rail: neighbours are pushed along it, and stop at the end caps. */
function constrain(s: Sim, n: number, gap: number, min: number, max: number) {
  const anchor = s.drag;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n - 1; i++) {
      const a = at(s.x, i);
      const b = at(s.x, i + 1);
      const over = gap - (b - a);
      if (over <= 0) continue;
      if (i === anchor) s.x[i + 1] = b + over;
      else if (i + 1 === anchor) s.x[i] = a - over;
      else {
        s.x[i] = a - over / 2;
        s.x[i + 1] = b + over / 2;
      }
      const va = at(s.vx, i);
      const vb = at(s.vx, i + 1);
      if (va > vb) {
        const shared = (va + vb) / 2;
        if (i !== anchor) s.vx[i] = shared;
        if (i + 1 !== anchor) s.vx[i + 1] = shared;
      }
    }
  }
  if (at(s.x, n - 1) > max) {
    s.x[n - 1] = max;
    s.vx[n - 1] = -Math.abs(at(s.vx, n - 1)) * 0.3;
  }
  for (let i = n - 2; i >= 0; i--) {
    const limit = at(s.x, i + 1) - gap;
    if (at(s.x, i) > limit) {
      s.x[i] = limit;
      s.vx[i] = Math.min(at(s.vx, i), at(s.vx, i + 1));
    }
  }
  if (at(s.x, 0) < min) {
    s.x[0] = min;
    s.vx[0] = Math.abs(at(s.vx, 0)) * 0.3;
  }
  for (let i = 1; i < n; i++) {
    const limit = at(s.x, i - 1) + gap;
    if (at(s.x, i) < limit) {
      s.x[i] = limit;
      s.vx[i] = Math.max(at(s.vx, i), at(s.vx, i - 1));
    }
  }
}

/** Pieces that swing into each other knock apart: the overlap is shared and the closing speed bounces back. */
function knock(s: Sim, n: number, g: Geo) {
  for (let i = 0; i < n - 1; i++) {
    if (!g.overlap[i]) continue;
    const li = at(g.reach, i) || 1;
    const lj = at(g.reach, i + 1) || 1;
    const ai = at(s.swing, i) * RAD;
    const aj = at(s.swing, i + 1) * RAD;
    const xi = at(s.x, i) - li * Math.sin(ai);
    const xj = at(s.x, i + 1) - lj * Math.sin(aj);
    const pen = g.foot - (xj - xi);
    if (pen <= 0) continue;
    s.swing[i] = clamp(at(s.swing, i) + (pen / 2 / li) * DEG, -MAX_SWING, MAX_SWING);
    s.swing[i + 1] = clamp(at(s.swing, i + 1) - (pen / 2 / lj) * DEG, -MAX_SWING, MAX_SWING);
    const ui = at(s.vx, i) - li * Math.cos(ai) * at(s.vswing, i) * RAD;
    const uj = at(s.vx, i + 1) - lj * Math.cos(aj) * at(s.vswing, i + 1) * RAD;
    if (ui > uj) {
      const d = (1.35 * (ui - uj)) / 2;
      s.vswing[i] = at(s.vswing, i) + (d / (li * Math.cos(ai))) * DEG;
      s.vswing[i + 1] = at(s.vswing, i + 1) - (d / (lj * Math.cos(aj))) * DEG;
    }
  }
}

interface GemArt {
  /** The outline of the stone, in a box 100 wide and 150 tall (y = 0 at the top, where the bail is). */
  d: string;
  /** Where the photo sits: x, y, width, height of the stone's bounding box. */
  box: [number, number, number, number];
  /** The facet lines of the cut. */
  facets: string;
  /** The claws that hold the stone: small gold dots. */
  claws: [number, number][];
  /** Where sparkles flare (percent across, percent down the 150-tall box). */
  glints: [number, number][];
}

const GEMS: Record<GemShape, GemArt> = {
  pear: {
    d: 'M50 2 C56 22 92 52 92 96 C92 126 73 148 50 148 C27 148 8 126 8 96 C8 52 44 22 50 2Z',
    box: [8, 2, 84, 146],
    facets: 'M50 2 L50 148 M8 96 L92 96 M50 2 L8 96 M50 2 L92 96 M8 96 L50 148 M92 96 L50 148',
    claws: [[50, 5], [11, 92], [89, 92], [50, 145]],
    glints: [[40, 38], [66, 62], [34, 78]],
  },
  oval: {
    d: 'M6 72 A44 68 0 1 1 94 72 A44 68 0 1 1 6 72Z',
    box: [6, 4, 88, 136],
    facets: 'M22 72 A28 44 0 1 1 78 72 A28 44 0 1 1 22 72Z M50 4 L50 28 M50 140 L50 116 M6 72 L22 72 M94 72 L78 72 M19 25 L33 40 M81 25 L67 40 M19 119 L33 104 M81 119 L67 104',
    claws: [[50, 6], [8, 72], [92, 72], [50, 138]],
    glints: [[36, 26], [68, 50], [40, 80]],
  },
  round: {
    d: 'M4 50 A46 46 0 1 1 96 50 A46 46 0 1 1 4 50Z',
    box: [4, 4, 92, 92],
    facets: 'M24 50 A26 26 0 1 1 76 50 A26 26 0 1 1 24 50Z M50 4 L50 24 M50 96 L50 76 M4 50 L24 50 M96 50 L76 50 M17 17 L32 32 M83 17 L68 32 M17 83 L32 68 M83 83 L68 68',
    claws: [[50, 6], [6, 50], [94, 50], [50, 94]],
    glints: [[34, 22], [66, 34], [44, 50]],
  },
  cushion: {
    d: 'M34 4 H66 A30 30 0 0 1 96 34 V66 A30 30 0 0 1 66 96 H34 A30 30 0 0 1 4 66 V34 A30 30 0 0 1 34 4Z',
    box: [4, 4, 92, 92],
    facets: 'M36 22 H64 A14 14 0 0 1 78 36 V64 A14 14 0 0 1 64 78 H36 A14 14 0 0 1 22 64 V36 A14 14 0 0 1 36 22Z M12 12 L26 26 M88 12 L74 26 M12 88 L26 74 M88 88 L74 74 M50 4 L50 22 M50 96 L50 78 M4 50 L22 50 M96 50 L78 50',
    claws: [[16, 16], [84, 16], [16, 84], [84, 84]],
    glints: [[30, 20], [70, 30], [50, 52]],
  },
  emerald: {
    d: 'M26 4 H74 L96 26 V102 L74 124 H26 L4 102 V26Z',
    box: [4, 4, 92, 120],
    facets: 'M32 22 H68 L80 34 V94 L68 106 H32 L20 94 V34Z M26 4 L32 22 M74 4 L68 22 M96 26 L80 34 M96 102 L80 94 M74 124 L68 106 M26 124 L32 106 M4 102 L20 94 M4 26 L20 34',
    claws: [[28, 6], [72, 6], [28, 122], [72, 122]],
    glints: [[34, 24], [66, 40], [40, 70]],
  },
  marquise: {
    d: 'M50 2 C88 38 88 112 50 148 C12 112 12 38 50 2Z',
    box: [18, 2, 64, 146],
    facets: 'M50 2 L50 148 M18 75 L82 75 M50 2 L18 75 M50 2 L82 75 M50 148 L18 75 M50 148 L82 75',
    claws: [[50, 5], [22, 75], [78, 75], [50, 145]],
    glints: [[44, 30], [58, 56], [42, 80]],
  },
};

const STAR = 'M12 0C12.8 7 17 11.2 24 12 17 12.8 12.8 17 12 24 11.2 17 7 12.8 0 12 7 11.2 11.2 7 12 0Z';
const GLINT_SIZE = [18, 13, 16];
const GLINT_DELAY = [0.08, 0.3, 0.46];

/** Three sparkles that flare on the stone the moment it is lit. */
function Glints({ shape }: { shape: GemShape }) {
  return (
    <span aria-hidden="true" className="piece__glints">
      {GEMS[shape].glints.map(([x, y], i) => (
        <motion.svg
          key={i}
          viewBox="0 0 24 24"
          className="piece__glint"
          style={{ left: `${x}%`, top: `${((18 + y * 1.5) / 168) * 100}%`, width: GLINT_SIZE[i] ?? 14, height: GLINT_SIZE[i] ?? 14 }}
          initial={{ scale: 0, rotate: 0, opacity: 0 }}
          animate={{ scale: [0, 1.15, 0.8, 0], rotate: [0, 0, 25, 60], opacity: [0, 1, 1, 0] }}
          transition={{ delay: GLINT_DELAY[i] ?? 0.3, duration: 0.85, times: [0, 0.3, 0.65, 1] }}
        >
          <path d={STAR} fill="#FFF8E4" />
        </motion.svg>
      ))}
    </span>
  );
}

/**
 * One pendant, drawn as a single picture: the photo cut to the shape of a stone, a veil that
 * shades it until it is lit, the facet lines and a touch of colour that appear in the light, a
 * gold setting with claws, and the bail the chain runs through. How lit it is comes from the
 * `--lit` variable the simulation writes on the piece, so the stylesheet does the fading.
 */
function Gem({ item, uid, lit, reduce }: { item: RailPiece; uid: string; lit: boolean; reduce: boolean }) {
  const art = GEMS[item.shape ?? 'oval'];
  const id = `${uid}-${item.id}`;
  const [bx, by, bw, bh] = art.box;
  const [fx, fy] = (item.focus ?? '50% 50%').split(' ').map((v) => parseFloat(v));
  const ax = (fx ?? 50) < 33 ? 'xMin' : (fx ?? 50) > 66 ? 'xMax' : 'xMid';
  const ay = (fy ?? 50) < 33 ? 'YMin' : (fy ?? 50) > 66 ? 'YMax' : 'YMid';

  return (
    <svg className="gem" viewBox="0 -18 100 168" aria-hidden="true">
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={art.d} />
        </clipPath>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF1C8" />
          <stop offset="0.35" stopColor="#D8B567" />
          <stop offset="0.7" stopColor="#8A6A2B" />
          <stop offset="1" stopColor="#E9CF8E" />
        </linearGradient>
        <linearGradient id={`${id}-fire`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFB3C7" />
          <stop offset="0.33" stopColor="#FFE9A8" />
          <stop offset="0.66" stopColor="#A8E6F0" />
          <stop offset="1" stopColor="#D9B8FF" />
        </linearGradient>
        <linearGradient id={`${id}-streak`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path d={art.d} className="gem__shadow" />
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={bx} y={by} width={bw} height={bh} className={item.cutout ? 'gem__backdrop gem__backdrop--light' : 'gem__backdrop'} />
        <image href={item.image} x={bx} y={by} width={bw} height={bh} preserveAspectRatio={`${ax}${ay} ${item.cutout ? 'meet' : 'slice'}`} />
        <rect x="0" y="-18" width="100" height="168" fill={`url(#${id}-fire)`} className="gem__fire" />
        <path d={art.facets} className="gem__facets" />
        <path d={art.d} className="gem__veil" />
        {lit && !reduce && (
          <motion.g initial={{ x: -90 }} animate={{ x: 150 }} transition={{ duration: 0.95, ease: EASE_OUT }}>
            <rect x="0" y="-20" width="34" height="180" fill={`url(#${id}-streak)`} transform="skewX(-16)" />
          </motion.g>
        )}
      </g>
      <path d={art.d} className="gem__bezel" stroke={`url(#${id}-gold)`} />
      <path d={art.d} className="gem__rim" />
      {art.claws.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.1" fill={`url(#${id}-gold)`} className="gem__claw" />
      ))}
      <ellipse cx="50" cy="-6" rx="5.5" ry="8.5" className="gem__bail" stroke={`url(#${id}-gold)`} />
    </svg>
  );
}

export function JewelRail<T extends RailPiece>({ items, label, onOpen, renderCaption, autoplay = true, interval = 2800 }: Props<T>) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const { reduce, active: screenActive, ready, rootRef } = useScreen();
  const count = items.length;
  const stageRef = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLButtonElement | null)[]>([]);
  const swings = useRef<(HTMLSpanElement | null)[]>([]);
  const pools = useRef<(HTMLSpanElement | null)[]>([]);
  const beams = useRef<(HTMLSpanElement | null)[]>([]);
  const sim = useRef(emptySim());
  const [size, setSize] = useState({ width: 0, h: 180, carousel: false });
  const [active, setActive] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  const [playing, setPlaying] = useState(autoplay);
  const [visible, setVisible] = useState(false);
  const pointer = useRef({ id: -1, index: -1, x: 0, y: 0, moved: false, kind: '', swipe: 0, lastX: 0, lastT: 0, v: 0 });
  const hover = useRef({ x: 0, t: 0, v: 0 });
  const suppressClick = useRef(false);

  const drops = useMemo(() => items.map((it) => clamp(it.drop ?? 0.85, 0.5, 1.2)), [items]);
  const geo = useMemo(() => geometry(size.h, size.width, size.carousel, drops), [size, drops]);
  const live = useRef({ active: null as number | null, geo, reduce, count, carouselIndex: 0 });
  live.current = { ...live.current, active, geo, reduce, count };

  const front = size.carousel ? (active ?? live.current.carouselIndex) : null;
  const litIndex = active ?? front;
  const current = litIndex === null ? null : (items[litIndex] ?? null);

  // ---- Size ---------------------------------------------------------------
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = (width: number) => {
      const fit = (width - 32) / (Math.max(1, count) * ASPECT * FIT);
      const carousel = count > 1 && fit < MIN_WIDE_H;
      const h = Math.round((carousel ? Math.min(CAROUSEL_H, Math.max(190, width * 0.58)) : Math.min(MAX_H, Math.max(70, fit))) * 10) / 10;
      setSize((old) => (Math.abs(old.width - width) < 0.5 && old.carousel === carousel && Math.abs(old.h - h) < 0.5 ? old : { width, h, carousel }));
    };
    measure(stage.clientWidth);
    const ro = new ResizeObserver((entries) => {
      const box = entries[0];
      if (box) measure(box.contentRect.width);
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, [count]);

  // ---- Painting: only touch the page when a value changed ---------------------
  const painted = useRef<string[][]>([]);
  useLayoutEffect(() => {
    painted.current = [];
  });

  const paint = useCallback((i: number) => {
    const s = sim.current;
    const g = live.current.geo;
    const slot = slots.current[i];
    if (!slot) return;
    const x = at(s.x, i);
    const swing = at(s.swing, i);
    const lit = (s.lit[i] ?? AMBIENT).toFixed(3);
    const a = swing * RAD;
    const reach = at(g.cords, i) + g.h * REACH;
    const spill = 0.12 * Math.max(at(s.lit, i - 1), at(s.lit, i + 1));
    const memo = painted.current[i] ?? (painted.current[i] = []);
    const put = (k: number, el: HTMLElement | null | undefined, prop: string, value: string) => {
      if (!el || memo[k] === value) return;
      memo[k] = value;
      el.style.setProperty(prop, value);
    };
    const beam = beams.current[i];
    const pool = pools.current[i];
    put(0, slot, 'transform', `translate3d(${(x - g.w / 2).toFixed(2)}px,0,0)`);
    put(1, slot, '--lit', lit);
    put(2, swings.current[i], 'transform', `rotate(${swing.toFixed(3)}deg)`);
    put(3, beam, 'transform', `translate3d(${(x - g.beamW / 2).toFixed(2)}px,0,0) rotate(${swing.toFixed(3)}deg)`);
    put(4, beam, '--lit', lit);
    put(5, pool, 'transform', `translate3d(${(x - Math.sin(a) * reach - g.poolW / 2).toFixed(1)}px,${(g.pivot + Math.cos(a) * reach - g.poolH / 2).toFixed(1)}px,0)`);
    put(6, pool, '--lit', lit);
    put(7, pool, '--pool', Math.min(1, at(s.lit, i) + spill).toFixed(3));
  }, []);

  // ---- The physics loop ---------------------------------------------------------
  const step = useCallback(
    (now: number) => {
      const s = sim.current;
      const { count: n, geo: g } = live.current;
      const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      const fade = 1 - Math.exp(-dt / FADE);
      for (let i = 0; i < n; i++) s.lit[i] = at(s.lit, i) + (at(s.tlit, i) - at(s.lit, i)) * fade;
      // Small fixed sub-steps keep the springs stable when a frame arrives late.
      const sub = Math.max(3, Math.ceil(dt / 0.011));
      const h = dt / sub;
      const couple = (COUPLING * METRES * DEG) / Math.max(1, g.h);
      const restoring = now > s.free;
      for (let k = 0; k < sub; k++) {
        for (let i = 0; i < n; i++) {
          const v = at(s.vx, i);
          s.pv[i] = v;
          if (i === s.drag) s.vx[i] = v + (-900 * (at(s.x, i) - s.dragX) - 60 * v) * h;
          else if (restoring) s.vx[i] = v + (-130 * (at(s.x, i) - at(s.tx, i)) - 2 * Math.sqrt(130) * 0.86 * v) * h;
          else s.vx[i] = v * Math.exp(-6 * h);
          s.x[i] = at(s.x, i) + at(s.vx, i) * h;
        }
        if (!g.carousel && n > 0) constrain(s, n, g.foot, g.min, g.max);
        for (let i = 0; i < n; i++) {
          const accel = clamp((at(s.vx, i) - at(s.pv, i)) / h, -12000, 12000);
          const metres = at(g.metres, i) || 0.6;
          const sa = -(GRAVITY / metres) * at(s.swing, i) - DAMPING * at(s.vswing, i) + (accel * couple) / metres;
          s.vswing[i] = at(s.vswing, i) + sa * h;
          const next = at(s.swing, i) + at(s.vswing, i) * h;
          if (Math.abs(next) > MAX_SWING) {
            s.swing[i] = Math.sign(next) * MAX_SWING;
            s.vswing[i] = -at(s.vswing, i) * 0.2;
          } else s.swing[i] = next;
        }
        knock(s, n, g);
      }
      let busy = s.drag >= 0 || now < s.free;
      for (let i = 0; i < n; i++) {
        paint(i);
        if (busy) continue;
        if (
          Math.abs(at(s.vx, i)) > 0.5 ||
          Math.abs(at(s.x, i) - at(s.tx, i)) > 0.25 ||
          Math.abs(at(s.swing, i)) > 0.02 ||
          Math.abs(at(s.vswing, i)) > 0.05 ||
          Math.abs(at(s.lit, i) - at(s.tlit, i)) > 0.002
        )
          busy = true;
      }
      if (busy) {
        s.raf = requestAnimationFrame(step);
        return;
      }
      // At rest: settle exactly and stop the loop until something moves again.
      s.raf = 0;
      s.last = 0;
      for (let i = 0; i < n; i++) {
        s.x[i] = at(s.tx, i);
        s.vx[i] = 0;
        s.swing[i] = 0;
        s.vswing[i] = 0;
        s.lit[i] = at(s.tlit, i);
        paint(i);
      }
    },
    [paint],
  );

  const kick = useCallback(() => {
    const s = sim.current;
    if (live.current.reduce) {
      for (let i = 0; i < live.current.count; i++) {
        s.x[i] = at(s.tx, i);
        s.vx[i] = 0;
        s.swing[i] = 0;
        s.vswing[i] = 0;
        s.lit[i] = s.tlit[i] ?? AMBIENT;
        paint(i);
      }
      return;
    }
    if (!s.raf) {
      s.last = 0;
      s.raf = requestAnimationFrame(step);
    }
  }, [paint, step]);

  const impulse = useCallback(
    (i: number, amount: number) => {
      const s = sim.current;
      if (live.current.reduce || i < 0 || i >= live.current.count) return;
      s.vswing[i] = at(s.vswing, i) + amount;
      kick();
    },
    [kick],
  );

  // Rest positions follow the size (and, in the carousel, which piece is in front).
  useLayoutEffect(() => {
    if (!size.width) return;
    const s = sim.current;
    const xs = restTargets(geo, count, front, size.carousel ? pointer.current.swipe : 0);
    const fresh = s.x.length !== count;
    for (let i = 0; i < count; i++) {
      s.tx[i] = xs[i] ?? 0;
      if (fresh || reduce) {
        s.x[i] = at(s.tx, i);
        s.vx[i] = 0;
        s.swing[i] = at(s.swing, i);
        s.vswing[i] = at(s.vswing, i);
      }
    }
    for (const list of [s.x, s.vx, s.pv, s.tx, s.swing, s.vswing]) list.length = count;
    for (let i = 0; i < count; i++) paint(i);
    kick();
  }, [size.width, size.carousel, geo, count, front, reduce, paint, kick]);

  // Which piece is in the light.
  useLayoutEffect(() => {
    const s = sim.current;
    for (let i = 0; i < count; i++) {
      s.tlit[i] = i === litIndex ? 1 : AMBIENT;
      if (reduce || s.lit[i] === undefined) s.lit[i] = at(s.tlit, i);
    }
    s.lit.length = count;
    s.tlit.length = count;
    for (let i = 0; i < count; i++) paint(i);
    kick();
  }, [litIndex, count, reduce, paint, kick]);

  // A hello: the pieces sway once, left to right, when the rail first appears.
  const swayed = useRef(false);
  useEffect(() => {
    if (!size.width || !visible || swayed.current || reduce || count === 0) return;
    swayed.current = true;
    const timers = items.map((_, i) => window.setTimeout(() => impulse(i, -SWAY), 90 + i * 80));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [size.width, visible, reduce, items, count, impulse]);

  useEffect(
    () => () => {
      cancelAnimationFrame(sim.current.raf);
      sim.current.raf = 0;
    },
    [],
  );

  // Is the rail on screen? (autoplay and the hello wait for it)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const io = new IntersectionObserver((entries) => setVisible(entries.some((e) => e.isIntersecting)), { root: rootRef.current, threshold: 0.35 });
    io.observe(stage);
    return () => io.disconnect();
  }, [rootRef, screenActive]);

  // ---- Choosing a piece ------------------------------------------------------------
  const choose = useCallback(
    (index: number | null, brush = 0) => {
      if (live.current.active === index) return;
      live.current.active = index;
      if (index !== null) {
        impulse(index - 1, NUDGE);
        impulse(index + 1, -NUDGE);
        if (brush) impulse(index, brush);
        live.current.carouselIndex = index;
      }
      setActive(index);
    },
    [impulse],
  );

  const stop = useCallback(() => setPlaying(false), []);

  useEffect(() => {
    if (!playing || reduce || count === 0 || !size.width || !visible || !screenActive || !ready) return;
    let timer = window.setTimeout(function advance() {
      const now = live.current.active;
      const first = live.current.geo.carousel ? Math.min(live.current.count - 1, live.current.carouselIndex + 1) : 0;
      choose(now === null ? first : (now + 1) % live.current.count);
      timer = window.setTimeout(advance, interval);
    }, active === null ? 900 : interval);
    return () => window.clearTimeout(timer);
  }, [playing, reduce, count, interval, size.width, visible, screenActive, ready, choose, active]);

  // ---- Pointer: brush to light, drag to slide, swipe in the carousel ----------------------
  function nearest(clientX: number, clientY: number) {
    const stage = stageRef.current;
    if (!stage) return null;
    const box = stage.getBoundingClientRect();
    const x = clientX - box.left;
    const y = clientY - box.top;
    const g = live.current.geo;
    if (y < 0 || y > g.height + 24) return null;
    const s = sim.current;
    let best: number | null = null;
    let distance = Infinity;
    let held = Infinity;
    for (let i = 0; i < live.current.count; i++) {
      const tip = at(s.x, i) - Math.sin(at(s.swing, i) * RAD) * at(g.reach, i);
      const d = Math.abs(x - tip);
      if (i === live.current.active) held = d;
      if (d < g.w * 0.7 && d < distance) {
        best = i;
        distance = d;
      }
    }
    // Stay on the lit piece while the pointer is still over it, so it does not flicker between two.
    if (best !== null && best !== live.current.active && held < g.w * 0.7 && distance + 8 > held) return live.current.active;
    return best;
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    const s = sim.current;
    const stage = stageRef.current;
    const now = performance.now();
    if (p.id === event.pointerId && stage) {
      const dx = event.clientX - p.x;
      if (!p.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(event.clientY - p.y)) {
        p.moved = true;
        stop();
        if (stage.isConnected) stage.setPointerCapture(event.pointerId);
        if (!live.current.geo.carousel && p.index >= 0) {
          s.drag = p.index;
          s.grab = event.clientX - stage.getBoundingClientRect().left - at(s.x, p.index);
        }
      }
      if (p.moved) {
        const v = (event.clientX - p.lastX) / Math.max(1, now - p.lastT);
        p.v = p.v * 0.6 + v * 0.4;
        p.lastX = event.clientX;
        p.lastT = now;
        if (s.drag >= 0) {
          s.dragX = event.clientX - stage.getBoundingClientRect().left - s.grab;
          s.free = now + 900;
          kick();
        } else if (live.current.geo.carousel) {
          p.swipe = dx;
          const xs = restTargets(live.current.geo, live.current.count, live.current.active ?? live.current.carouselIndex, dx);
          for (let i = 0; i < live.current.count; i++) s.tx[i] = xs[i] ?? 0;
          kick();
        }
      }
      return;
    }
    // Hovering with a mouse: light the piece under it, and let how fast the mouse moves set the swing.
    const last = hover.current;
    const v = last.t ? (event.clientX - last.x) / Math.max(1, now - last.t) : 0;
    hover.current = { x: event.clientX, t: now, v: last.v * 0.5 + v * 0.5 };
    if (event.pointerType !== 'mouse' || live.current.geo.carousel) return;
    const hit = nearest(event.clientX, event.clientY);
    if (hit !== null && hit !== live.current.active) {
      stop();
      choose(hit, clamp(-hover.current.v * 16, -22, 22));
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const hit = nearest(event.clientX, event.clientY);
    suppressClick.current = false;
    pointer.current = { id: event.pointerId, index: hit ?? -1, x: event.clientX, y: event.clientY, moved: false, kind: event.pointerType, swipe: 0, lastX: event.clientX, lastT: performance.now(), v: 0 };
  };

  const finishPointer = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const p = pointer.current;
    if (p.id !== event.pointerId) return;
    const s = sim.current;
    const stage = stageRef.current;
    if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    pointer.current = { ...p, id: -1 };
    const now = performance.now();
    if (s.drag >= 0) {
      // Let go of a piece and it carries on sliding with the speed of your hand.
      s.vx[s.drag] = now - p.lastT > 90 ? 0 : clamp(p.v * 1000, -2500, 2500);
      s.drag = -1;
      s.free = now + 350;
      kick();
      return;
    }
    if (p.moved && live.current.geo.carousel) {
      const dx = event.clientX - p.x;
      const from = live.current.active ?? live.current.carouselIndex;
      const shift = Math.abs(dx) > 40 || Math.abs(p.v) > 0.45 ? (dx < 0 ? 1 : -1) : 0;
      pointer.current.swipe = 0;
      const next = clamp(from + shift, 0, live.current.count - 1);
      if (next === from) {
        const xs = restTargets(live.current.geo, live.current.count, from, 0);
        for (let i = 0; i < live.current.count; i++) s.tx[i] = xs[i] ?? 0;
        kick();
      }
      choose(next);
      return;
    }
    if (cancelled || p.moved || p.index < 0) return;
    stop();
    // On a touch screen the first tap lights a piece; only a second tap opens it.
    if (p.kind !== 'mouse' && live.current.active !== p.index) {
      choose(p.index);
      suppressClick.current = true;
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    stop();
    const from = active ?? focusIndex;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : clamp(from + (event.key === 'ArrowRight' ? 1 : -1), 0, count - 1);
    setFocusIndex(next);
    choose(next);
    slots.current[next]?.focus({ preventScroll: true });
  };

  // The rod runs the full width of the page column: its end balls sit just inside the edges.
  const trackLeft = geo.carousel ? -4 : 9;
  const captionId = `${uid}-caption`;

  return (
    <div
      className="rail"
      data-mode={size.carousel ? 'carousel' : 'rail'}
      onPointerLeave={(event) => {
        // Leaving the whole display switches the light off again.
        if (event.pointerType === 'mouse' && pointer.current.id < 0 && !size.carousel && !document.activeElement?.matches('[data-piece]:focus-visible')) choose(null);
      }}
    >
      <div
        ref={stageRef}
        role="group"
        aria-label={label}
        className="rail__stage"
        style={{ height: geo.height }}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
        onPointerUp={(e) => finishPointer(e, false)}
        onPointerCancel={(e) => finishPointer(e, true)}
        onKeyDown={onKeyDown}
      >
        {/* Light: a cone from above and a warm pool around each piece */}
        <div aria-hidden="true" className="rail__lights" style={{ visibility: size.width ? undefined : 'hidden' }}>
          {items.map((item, i) => {
            const cord = geo.cords[i] ?? 0;
            return (
              <Fragment key={item.id}>
                <span
                  ref={(node) => {
                    beams.current[i] = node;
                  }}
                  className="rail__beam"
                  style={{ top: geo.pivot, width: geo.beamW, height: cord + geo.h * 1.1 }}
                />
                <span
                  ref={(node) => {
                    pools.current[i] = node;
                  }}
                  className="rail__pool"
                  style={{ width: geo.poolW, height: geo.poolH }}
                />
              </Fragment>
            );
          })}
        </div>

        {/* The rail itself */}
        <div aria-hidden="true" className="rail__bar" style={{ left: trackLeft, right: trackLeft, top: geo.barTop, height: geo.barH, visibility: size.width ? undefined : 'hidden' }}>
          {!geo.carousel && (
            <>
              <span className="rail__cap rail__cap--l" />
              <span className="rail__cap rail__cap--r" />
            </>
          )}
        </div>

        {items.map((item, i) => {
          const lit = litIndex === i;
          const cord = geo.cords[i] ?? 0;
          // One fine chain from the hook down to the bail of the stone.
          const chain = `M${geo.w / 2} 0 L${geo.w / 2} ${(cord - geo.h * 0.085).toFixed(1)}`;
          return (
            <button
              key={item.id}
              ref={(node) => {
                slots.current[i] = node;
              }}
              type="button"
              data-piece={i}
              data-lit={lit ? 'true' : 'false'}
              tabIndex={i === (active ?? focusIndex) ? 0 : -1}
              aria-label={item.name}
              aria-describedby={captionId}
              aria-pressed={lit}
              className="piece"
              style={{
                top: geo.barTop,
                width: geo.w,
                height: geo.adapter + cord + geo.h + 24,
                zIndex: lit ? 20 : 10,
                visibility: size.width ? undefined : 'hidden',
                transform: `translate3d(${(at(sim.current.x, i) - geo.w / 2).toFixed(2)}px,0,0)`,
                ['--lit' as string]: (sim.current.lit[i] ?? AMBIENT).toFixed(3),
              }}
              onFocus={() => {
                setFocusIndex(i);
                if (pointer.current.id < 0) {
                  stop();
                  choose(i);
                }
              }}
              onClick={(event) => {
                // A drag, or the first tap of a touch, must not open the piece.
                if (suppressClick.current) {
                  suppressClick.current = false;
                  return;
                }
                if (pointer.current.moved) return;
                stop();
                onOpen(item, event);
              }}
            >
              <span aria-hidden="true" className="piece__clip" style={{ height: geo.adapter }} />
              <span
                ref={(node) => {
                  swings.current[i] = node;
                }}
                className="piece__swing"
                style={{ top: geo.adapter, transform: `rotate(${at(sim.current.swing, i).toFixed(3)}deg)` }}
              >
                <svg aria-hidden="true" className="piece__chain" width={geo.w} height={cord + 3} viewBox={`0 0 ${geo.w} ${cord + 3}`}>
                  <path d={chain} className="piece__chain-line" />
                  <path d={chain} className="piece__chain-beads" />
                  <circle cx={geo.w / 2} cy="0" r="3.2" className="piece__ring" />
                </svg>
                <span className="piece__tag" style={{ top: cord, height: geo.h }}>
                  <Gem item={item} uid={uid} lit={lit} reduce={reduce} />
                  {lit && !reduce && <Glints key={`${i}-${litIndex}`} shape={item.shape ?? 'oval'} />}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {size.carousel && count > 1 && (
        <div aria-hidden="true" className="rail__dots">
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              tabIndex={-1}
              aria-current={front === i}
              className={front === i ? 'rail__dot rail__dot--on' : 'rail__dot'}
              onClick={() => {
                stop();
                choose(i);
              }}
            />
          ))}
        </div>
      )}

      <div id={captionId} className="rail__caption" aria-live="polite">
        {renderCaption(current)}
      </div>
    </div>
  );
}
