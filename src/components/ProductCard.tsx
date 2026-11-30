import type { MouseEvent } from 'react';
import { motion } from 'framer-motion';
import type { Product } from '../data/products';
import { photoUrl } from '../data/photos';
import { formatPrice } from '../data/shop';
import { tileProps, tileZoom } from '../motion';
import { Photo } from './Photo';
import { Tilt } from './Tilt';

interface Props {
  product: Product;
  onOpen: (e: MouseEvent<HTMLElement>) => void;
  /** Show the "New" flag on the photo. */
  showNew?: boolean;
}

/** A piece in a grid: its photo (it leans a little toward the mouse), then its name and, once the shop adds one, its price. */
export function ProductCard({ product: p, onOpen, showNew }: Props) {
  return (
    <motion.button type="button" className="tile" onClick={onOpen} {...tileProps}>
      <Tilt className={p.cutout ? 'tile__photo tile__photo--cutout' : 'tile__photo'} tilt={4}>
        {showNew && p.isNew && <span className="flag">New</span>}
        <motion.span className="tile__zoom" variants={tileZoom}>
          <Photo src={photoUrl(p.id) ?? ''} alt={p.name} focus={p.focus} cutout={p.cutout} />
        </motion.span>
      </Tilt>
      <span className="tile__name">{p.name}</span>
      {p.price !== undefined && <span className="tile__price">{formatPrice(p.price)}</span>}
    </motion.button>
  );
}
