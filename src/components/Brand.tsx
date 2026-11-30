import { BRAND, SHOP } from '../data/shop';

/**
 * The shop's logo: a maker's hallmark ("JK", like the stamp punched into real jewellery) next to
 * the rest of the name. Plain type, no drawing, so it stays sharp at any size.
 */
export function Brand({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span className={tone === 'light' ? 'lockup lockup--light' : 'lockup'}>
      <span className="mark">{BRAND.mark}</span>
      <span className="lockup__text">
        <span className="lockup__name">{BRAND.word}</span>
        <span className="lockup__sub">{SHOP.descriptor}</span>
      </span>
    </span>
  );
}
