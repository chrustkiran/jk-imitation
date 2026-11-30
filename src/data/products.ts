/**
 * All shop content lives here so it is easy to edit.
 *
 * Photos are served from /public/images. Several products share a photo:
 * `pos` (object-position + transform-origin) and `s` (scale) pick a different
 * close-up of the same photo for each card.
 */

export const PHOTOS = {
  goldChains: '/images/gold-chains.jpg',
  crystalBangles: '/images/crystal-bangles.jpg',
  heroNecklace: '/images/hero-necklace.png',
} as const;

export type CategoryKey = 'necklace' | 'earrings' | 'bangle' | 'ring';

export interface Category {
  key: CategoryKey;
  /** URL slug used in /collection/:category */
  slug: string;
  label: string;
  src: string;
  pos: string;
  s: number;
}

export interface Product {
  id: string;
  kind: CategoryKey;
  name: string;
  src: string;
  pos: string;
  s: number;
  isNew?: boolean;
}

export const CATEGORIES: Category[] = [
  { key: 'necklace', slug: 'necklaces', label: 'Necklaces', src: PHOTOS.goldChains, pos: '45% 62%', s: 1.2 },
  { key: 'earrings', slug: 'earrings', label: 'Earrings', src: PHOTOS.goldChains, pos: '78% 48%', s: 1.7 },
  { key: 'bangle', slug: 'bangles', label: 'Bangles', src: PHOTOS.crystalBangles, pos: '70% 45%', s: 1.25 },
  { key: 'ring', slug: 'rings', label: 'Rings', src: PHOTOS.crystalBangles, pos: '31% 47%', s: 2.6 },
];

const A = PHOTOS.goldChains;
const B = PHOTOS.crystalBangles;

export const PRODUCTS: Product[] = [
  { id: 'n1', kind: 'necklace', name: 'Aurelia Fine Chain', src: B, pos: '24% 22%', s: 2.2, isNew: true },
  { id: 'n2', kind: 'necklace', name: 'Celeste Layered Chains', src: A, pos: '45% 70%', s: 1.6 },
  { id: 'n3', kind: 'necklace', name: 'Noor Herringbone Chain', src: A, pos: '60% 26%', s: 1.8 },
  { id: 'e1', kind: 'earrings', name: 'Lumi Bow Studs', src: B, pos: '14% 66%', s: 2.8, isNew: true },
  { id: 'e2', kind: 'earrings', name: 'Stella Chunky Hoops', src: A, pos: '78% 48%', s: 1.7 },
  { id: 'e3', kind: 'earrings', name: 'Mira Gold Huggies', src: A, pos: '82% 92%', s: 2.2 },
  { id: 'b1', kind: 'bangle', name: 'Siena Crystal Stack', src: B, pos: '70% 45%', s: 1.3, isNew: true },
  { id: 'b2', kind: 'bangle', name: 'Vera Twist Bangles', src: B, pos: '60% 62%', s: 2.0 },
  { id: 'b3', kind: 'bangle', name: 'Ivy Filigree Bangle', src: B, pos: '78% 28%', s: 2.2 },
  { id: 'r1', kind: 'ring', name: 'Solene Cocktail Rings', src: B, pos: '31% 47%', s: 3.0, isNew: true },
  { id: 'r2', kind: 'ring', name: 'Aria Sculpted Ring', src: A, pos: '40% 18%', s: 2.2 },
  { id: 'r3', kind: 'ring', name: 'Luna Swirl Ring', src: B, pos: '28% 62%', s: 3.0 },
];

export type ToneKey = 'gold' | 'rose' | 'silver';

export const TONES: { key: ToneKey; label: string; swatch: string; filter: string }[] = [
  { key: 'gold', label: 'Gold tone', swatch: 'linear-gradient(135deg, #F6E3B4, #C9A05A 55%, #8A6A30)', filter: 'none' },
  { key: 'rose', label: 'Rose gold tone', swatch: 'linear-gradient(135deg, #F7D3C4, #C98B78 55%, #8E5646)', filter: 'sepia(0.25) saturate(0.85) hue-rotate(-22deg)' },
  { key: 'silver', label: 'Silver tone', swatch: 'linear-gradient(135deg, #F4F4F2, #B9BBC0 55%, #7A7D85)', filter: 'grayscale(1) brightness(1.08) contrast(1.05)' },
];

/** Placeholder link: replace with the shop's WhatsApp link, e.g. https://wa.me/<number> */
export const WHATSAPP_URL = '#';

// ---- helpers -------------------------------------------------------------

export const catLabel = (k: CategoryKey) => CATEGORIES.find((c) => c.key === k)?.label ?? '';
export const catBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
export const productCode = (p: Product) => 'JK-' + p.id.toUpperCase();
export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id) ?? PRODUCTS[0];

export function relatedTo(product: Product): Product[] {
  const sameKind = PRODUCTS.filter((p) => p.kind === product.kind && p.id !== product.id);
  const other = PRODUCTS.find((p) => p.kind !== product.kind && p.isNew);
  return other ? [...sameKind, other] : sameKind;
}
