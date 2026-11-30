import { forwardRef } from 'react';
import type { Go } from '../App';
import { BagIcon } from './Icons';

interface Props {
  bag: number;
  go: Go;
}

export const Header = forwardRef<HTMLElement, Props>(function Header({ bag, go }, ref) {
  return (
    <header ref={ref} className="header">
      <button
        type="button"
        className="plain-btn"
        onClick={() => go('/')}
        aria-label="JK Western Imitation Jewelleries, home"
        style={{ display: 'flex', alignItems: 'center', gap: 12 }}
      >
        <span
          style={{
            width: 44, height: 44, flex: 'none', borderRadius: '50%', border: '1px solid #D8B67A',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Bodoni Moda', serif", fontSize: 18, fontWeight: 600, color: '#D8B67A',
          }}
        >
          JK
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: 1.2 }}>
          <span style={{ fontFamily: "'Bodoni Moda', serif", fontSize: 18, fontWeight: 600, letterSpacing: '0.04em' }}>JK Western</span>
          <span style={{ fontSize: 10, letterSpacing: '0.26em', color: '#CDB78D' }}>IMITATION JEWELLERIES</span>
        </span>
      </button>

      <nav aria-label="Main" style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
        <button type="button" className="plain-btn nav-link jk-link" onClick={() => go('/')}>
          Home
        </button>
        <button type="button" className="plain-btn nav-link jk-link" onClick={(e) => go('/collection/all', e)}>
          Collections
        </button>
        <button
          type="button"
          className="jk-ghost"
          aria-label={`Bag, ${bag} ${bag === 1 ? 'item' : 'items'}`}
          style={{
            appearance: 'none', background: 'none', border: '1px solid rgba(216, 182, 122, 0.35)', borderRadius: 999,
            color: '#F2DFB4', font: 'inherit', fontSize: 14, fontWeight: 600, padding: '10px 16px', minHeight: 44,
            display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'border-color .25s, color .25s',
          }}
        >
          <BagIcon />
          <span aria-live="polite">{bag}</span>
        </button>
      </nav>
    </header>
  );
});
