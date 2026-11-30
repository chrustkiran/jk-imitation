import type { MouseEvent } from 'react';
import { motion } from 'framer-motion';
import type { Category } from '../data/products';
import { photoUrl } from '../data/photos';
import { tileProps, tileZoom } from '../motion';
import { Photo } from './Photo';
import { Tilt } from './Tilt';

interface Props {
  category: Category;
  count: number;
  onOpen: (e: MouseEvent<HTMLElement>) => void;
}

/** One kind of jewellery on the home page: an arched photo that leans toward the mouse, its name and how many pieces. */
export function CategoryCard({ category: c, count, onOpen }: Props) {
  return (
    <motion.button type="button" className="cat" onClick={onOpen} {...tileProps}>
      <Tilt className="cat__photo" tilt={6}>
        <motion.span className="cat__zoom" variants={tileZoom}>
          <Photo src={photoUrl(c.cover) ?? ''} alt={`${c.label}`} />
        </motion.span>
      </Tilt>
      <span>
        <span className="cat__name">{c.label}</span>
        <span className="cat__count">{count} pieces</span>
      </span>
    </motion.button>
  );
}
