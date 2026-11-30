import { photoUrl } from './photos';

/**
 * The pieces in the shop. Everything about what is for sale lives here.
 * (The shop's own details, like the WhatsApp number, live in shop.ts.)
 *
 * Each piece's photo is the file named after its id in src/assets/products/ (see photos.ts).
 * The photos there now are free stand-ins (see src/assets/CREDITS.md): replace them with your
 * own, and rename and re-describe the pieces to match.
 */

export type CategoryKey = 'necklace' | 'earrings' | 'bangle' | 'ring';

export interface Category {
  key: CategoryKey;
  /** URL slug used in /collection/:category */
  slug: string;
  label: string;
  /** The piece whose photo stands for this category on the home page. */
  cover: string;
}

export interface Product {
  id: string;
  kind: CategoryKey;
  name: string;
  /** One plain sentence about what the piece looks like. */
  about: string;
  isNew?: boolean;
  /** Price in the shop currency. Leave it out and the piece shows "Message us for the price". */
  price?: number;
  /** Where to centre the photo when it is cropped to a square, e.g. '50% 30%'. */
  focus?: string;
  /** A photo with a transparent background: shown whole, on a soft pink backdrop. */
  cutout?: boolean;
}

export const CATEGORIES: Category[] = [
  { key: 'necklace', slug: 'necklaces', label: 'Necklaces', cover: 'n2' },
  { key: 'earrings', slug: 'earrings', label: 'Earrings', cover: 'e3' },
  { key: 'bangle', slug: 'bangles', label: 'Bangles', cover: 'b1' },
  { key: 'ring', slug: 'rings', label: 'Rings', cover: 'r1' },
];

const ALL: Product[] = [
  { id: 'n1', kind: 'necklace', name: 'Twisted Crystal Necklace', about: 'A twisted gold-tone chain set with crystals, with a drop pendant.', isNew: true, cutout: true },
  { id: 'n2', kind: 'necklace', name: 'Layered Chain Necklace', about: 'Fine gold-tone chains with small pendants, worn together.' },
  { id: 'n3', kind: 'necklace', name: 'Herringbone Chain Necklace', about: 'A flat herringbone chain that sits close to the neck.', focus: '50% 40%' },
  { id: 'e1', kind: 'earrings', name: 'Crystal Stud Earrings', about: 'Round studs set with sparkling crystals.', isNew: true },
  { id: 'e2', kind: 'earrings', name: 'Chunky Hoop Earrings', about: 'Thick gold-tone hoops with a smooth finish.' },
  { id: 'e3', kind: 'earrings', name: 'Gold Huggie Earrings', about: 'Small gold-tone hoops that sit close to the ear.' },
  { id: 'b1', kind: 'bangle', name: 'Crystal Bangle', about: 'A rose gold-tone bangle set with crystals.', isNew: true },
  { id: 'b2', kind: 'bangle', name: 'Twisted Gold Bangle', about: 'A slim gold-tone bangle with a twisted shape.' },
  { id: 'b3', kind: 'bangle', name: 'Slim Gold Bangle', about: 'A slim, plain gold-tone bangle.' },
  { id: 'r1', kind: 'ring', name: 'Pink Stone Cocktail Ring', about: 'A rose gold-tone ring with a pink stone.', isNew: true },
  { id: 'r2', kind: 'ring', name: 'Gold Stone Ring', about: 'A gold-tone ring with a clear stone.' },
  { id: 'r3', kind: 'ring', name: 'Stackable Rings', about: 'A set of slim rings you can wear together.' },
];

/** Only pieces that have a photo are shown. */
export const PRODUCTS: Product[] = ALL.filter((p) => photoUrl(p.id));

/** Customers pick a finish when they order. It goes into the WhatsApp message; we confirm stock in the chat. */
export const FINISHES = ['Gold tone', 'Rose gold tone', 'Silver tone'] as const;
export type Finish = (typeof FINISHES)[number];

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
