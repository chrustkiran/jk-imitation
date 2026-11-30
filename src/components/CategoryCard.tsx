import type { MouseEvent } from 'react';
import { motion } from 'framer-motion';
import type { Category } from '../data/products';
import { photoUrl } from '../data/photos';
import { tileProps, tileZoom } from '../motion';
import { Photo } from './Photo';

interface Props {
  category: Category;
  count: number;
  onOpen: (e: MouseEvent<HTMLElement>) => void;
}

/** One kind of jewellery on the home page: a photo, its name and how many pieces. */
export function CategoryCard({ category: c, count, onOpen }: Props) {
  return (
    <motion.button type="button" className="cat" onClick={onOpen} {...tileProps}>
      <span className="cat__photo">
        <motion.span className="cat__zoom" variants={tileZoom}>
          <Photo src={photoUrl(c.cover) ?? ''} alt={`${c.label}`} />
        </motion.span>
      </span>
      <span>
        <span className="cat__name">{c.label}</span>
        <span className="cat__count">{count} pieces</span>
      </span>
    </motion.button>
  );
}
