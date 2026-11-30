import hero from '../assets/hero/hero.jpg';
import about from '../assets/hero/about.jpg';

/**
 * Photos are found by file name, so adding or replacing one never needs a code change:
 * put a file named after the piece (n2.jpg, e1.png, ...) in src/assets/products/.
 * A piece with no photo is simply left out of the shop.
 */
const files = import.meta.glob('../assets/products/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const byId: Record<string, string> = {};
for (const [path, url] of Object.entries(files)) {
  const name = path.split('/').pop() ?? '';
  byId[name.replace(/\.[^.]+$/, '')] = url;
}

export const photoUrl = (id: string): string | undefined => byId[id];

export const HERO_PHOTO = hero;
export const ABOUT_PHOTO = about;
