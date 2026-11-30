import type { MouseEvent } from 'react';
import { catLabel, type Product } from '../data/products';
import { CropImage } from './CropImage';

interface Props {
  product: Product;
  onOpen: (e: MouseEvent<HTMLElement>) => void;
  showNew?: boolean;
}

export function ProductCard({ product: p, onOpen, showNew }: Props) {
  return (
    <button type="button" className="card jk-card" onClick={onOpen}>
      <div className="card-photo" style={{ aspectRatio: '1 / 1' }}>
        {showNew && <span className="badge-new">NEW</span>}
        <div className="jk-zoom">
          <CropImage src={p.src} pos={p.pos} s={p.s} alt={p.name} />
        </div>
      </div>
      <div className="card-body">
        <span className="card-cat">{catLabel(p.kind).toUpperCase()}</span>
        <span className="card-name">{p.name}</span>
        <span className="card-price">[PRICE]</span>
      </div>
    </button>
  );
}
