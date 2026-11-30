import { memo, useEffect, useRef } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import type { Go } from '../App';
import { CATEGORIES, PRODUCTS, catBySlug } from '../data/products';
import { helpMessage } from '../data/shop';
import { ChevronLeft } from '../components/Icons';
import { OrderButton } from '../components/OrderButton';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { EASE_OUT, SPRING } from '../motion';

interface Props {
  catSlug: string;
  go: Go;
  /** True while this screen is the one on show. */
  active: boolean;
}

const FILTERS = [{ slug: 'all', label: 'All' }, ...CATEGORIES.map((c) => ({ slug: c.slug, label: c.label }))];

// Pieces fade in through <Reveal>; this only handles leaving. For a filter change made on
// this screen they fade away. When the screen is being zoomed in to, the old grid is dropped
// instantly so it doesn't fight the zoom.
const pieceExit: Variants = {
  gone: (animate: boolean) => (animate ? { opacity: 0, transition: { duration: 0.2, ease: 'easeIn' } } : { opacity: 0, transition: { duration: 0 } }),
};

export const CollectionScreen = memo(function CollectionScreen({ catSlug, go, active }: Props) {
  const cat = catBySlug(catSlug);
  const listed = cat ? PRODUCTS.filter((p) => p.kind === cat.key) : PRODUCTS;
  const title = cat ? cat.label : 'All jewellery';

  const wasActive = useRef(active);
  const animate = wasActive.current && active;
  useEffect(() => {
    wasActive.current = active;
  }, [active]);

  return (
    <>
      <div className="header-spacer" />
      <div className="container page">
        <nav aria-label="Breadcrumb">
          <button type="button" className="crumb" onClick={(e) => go('/', e, { top: true })}>
            <ChevronLeft />
            Home
          </button>
        </nav>

        <div className="split page-head">
          <h1>{title}</h1>
          <p className="lead">{listed.length} pieces. Tap a piece to see it up close.</p>
        </div>

        <div className="chips" role="group" aria-label="Show">
          {FILTERS.map((f) => {
            const on = f.slug === catSlug;
            return (
              <motion.button
                key={f.slug}
                type="button"
                className="chip"
                aria-pressed={on}
                onClick={() => go(`/collection/${f.slug}`, undefined, { replace: true, keepScroll: true })}
                initial={false}
                animate={{
                  backgroundColor: on ? 'var(--ink)' : '#FFFFFF',
                  color: on ? '#FFFFFF' : 'var(--ink)',
                  borderColor: on ? 'var(--ink)' : 'var(--line-strong)',
                }}
                whileTap={{ scale: 0.97 }}
                transition={{ default: { duration: 0.2, ease: EASE_OUT }, scale: SPRING }}
              >
                {f.label}
              </motion.button>
            );
          })}
        </div>

        <div className="grid-products">
          <AnimatePresence mode="popLayout" custom={animate}>
            {listed.map((p) => (
              <motion.div
                key={p.id}
                layout={animate ? 'position' : false}
                custom={animate}
                variants={pieceExit}
                exit="gone"
                transition={{ layout: { duration: 0.45, ease: EASE_OUT } }}
              >
                <Reveal stagger>
                  <ProductCard product={p} showNew onOpen={(e) => go(`/product/${p.id}`, e)} />
                </Reveal>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <aside className="split help">
          <h2>Can't see what you're after?</h2>
          <div className="help__body">
            <p>Message us and tell us what you have in mind. We'll help you find it.</p>
            <OrderButton message={helpMessage} label="Ask us on WhatsApp" />
          </div>
        </aside>
      </div>
    </>
  );
});
