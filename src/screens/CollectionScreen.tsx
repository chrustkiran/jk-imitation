import { memo, useEffect, useRef } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import type { Go } from '../App';
import { CATEGORIES, PRODUCTS, catBySlug } from '../data/products';
import { ProductCard } from '../components/ProductCard';

interface Props {
  catSlug: string;
  go: Go;
  /** True while this screen is the one on show. */
  active: boolean;
}

const PILLS = [{ slug: 'all', label: 'All' }, ...CATEGORIES.map((c) => ({ slug: c.slug, label: c.label }))];

// Cards only animate for filter changes made on this screen. When the screen is
// being zoomed in to, the grid swaps instantly so it doesn't fight the zoom.
const cardVariants: Variants = {
  hidden: (animate: boolean) => (animate ? { opacity: 0, scale: 0.94, y: 16 } : { opacity: 1, scale: 1, y: 0 }),
  shown: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.5, ease: [0.2, 0.7, 0.2, 1] } },
  gone: (animate: boolean) =>
    animate ? { opacity: 0, scale: 0.94, transition: { duration: 0.28, ease: 'easeIn' } } : { opacity: 0, transition: { duration: 0 } },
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
      <div className="section" style={{ paddingTop: 40, paddingBottom: 96, display: 'flex', flexDirection: 'column', gap: 28 }}>
        <nav aria-label="Breadcrumb" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, fontSize: 13, color: '#CDB78D', letterSpacing: '0.06em' }}>
          <button type="button" className="plain-btn jk-link" onClick={() => go('/')} style={{ padding: '8px 4px', color: '#CDB78D' }}>
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span aria-current="page" style={{ color: '#F2DFB4', padding: '8px 4px' }}>{title}</span>
        </nav>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h1 style={{ margin: 0, fontFamily: 'var(--serif)', fontWeight: 500, fontSize: 'clamp(44px, 5.5vw, 76px)', lineHeight: 1 }}>{title}</h1>
            <p style={{ margin: 0, color: '#CDB78D', fontSize: 15 }}>{listed.length} pieces</p>
          </div>
          <div role="group" aria-label="Filter by style" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PILLS.map((f) => {
              const on = f.slug === catSlug;
              return (
                <button
                  key={f.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => go(`/collection/${f.slug}`, undefined, { replace: true, keepScroll: true })}
                  className={on ? undefined : 'jk-ghost'}
                  style={{
                    appearance: 'none', font: 'inherit', fontSize: 14, fontWeight: 600, padding: '10px 18px', minHeight: 44,
                    borderRadius: 999, cursor: 'pointer',
                    background: on ? '#D8B67A' : 'transparent',
                    color: on ? '#15110E' : '#F2DFB4',
                    border: `1px solid ${on ? '#D8B67A' : 'rgba(216, 182, 122, 0.35)'}`,
                    transition: 'background .3s, color .3s, border-color .3s',
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-products" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
          <AnimatePresence mode="popLayout" initial={false} custom={animate}>
            {listed.map((p) => (
              <motion.div
                key={p.id}
                layout={animate ? 'position' : false}
                custom={animate}
                variants={cardVariants}
                initial="hidden"
                animate="shown"
                exit="gone"
                transition={{ layout: { duration: 0.5, ease: [0.2, 0.7, 0.2, 1] } }}
              >
                <ProductCard product={p} onOpen={(e) => go(`/product/${p.id}`, e)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
});
