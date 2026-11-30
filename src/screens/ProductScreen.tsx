import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import type { Go, View } from '../App';
import { FINISHES, getProduct, productCode, relatedTo, type CategoryKey, type Finish } from '../data/products';
import { photoUrl } from '../data/photos';
import { HELP_LINE, formatPrice, orderMessage } from '../data/shop';
import { ChevronLeft } from '../components/Icons';
import { OrderButton } from '../components/OrderButton';
import { Photo } from '../components/Photo';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { ZoomablePhoto } from '../components/ProductZoom';
import { EASE_OUT, SPRING } from '../motion';

interface Props {
  productId: string;
  prev: View;
  go: Go;
  back: () => void;
}

const SINGLE: Record<CategoryKey, string> = { necklace: 'Necklace', earrings: 'Earrings', bangle: 'Bangle', ring: 'Ring' };

export const ProductScreen = memo(function ProductScreen({ productId, prev, go, back }: Props) {
  const product = getProduct(productId);
  const related = relatedTo(product);
  const [finish, setFinish] = useState<Finish>('Gold tone');
  const code = productCode(product);
  const message = orderMessage(product.name, code, finish);

  return (
    <>
      <div className="header-spacer" />
      {/* Keyed by piece, so switching to another one replays its entrance. */}
      <div key={product.id} className="container page product">
        <nav aria-label="Breadcrumb">
          <button type="button" className="crumb" onClick={back}>
            <ChevronLeft />
            {prev === 'home' ? 'Back to home' : 'Back to the shop'}
          </button>
        </nav>

        <div className="split split--flip product__grid">
          <Reveal className={product.cutout ? 'product__photo product__photo--cutout' : 'product__photo'}>
            <ZoomablePhoto name={product.name}>
              <Photo src={photoUrl(product.id) ?? ''} alt={product.name} focus={product.focus} cutout={product.cutout} eager />
            </ZoomablePhoto>
          </Reveal>

          <Reveal className="product__info" delay={0.08}>
            <h1>{product.name}</h1>
            <p className={product.price === undefined ? 'product__price product__price--ask' : 'product__price'}>
              {product.price === undefined ? 'Message us for the price' : formatPrice(product.price)}
            </p>
            <p className="product__about">
              {product.about} {HELP_LINE[product.kind]}
            </p>

            <fieldset className="finish">
              <legend>Which finish would you like?</legend>
              <div className="finish__row">
                {FINISHES.map((f) => {
                  const on = f === finish;
                  return (
                    <motion.button
                      key={f}
                      type="button"
                      className="chip"
                      aria-pressed={on}
                      onClick={() => setFinish(f)}
                      initial={false}
                      animate={{
                        backgroundColor: on ? 'var(--ink)' : '#FFFFFF',
                        color: on ? '#FFFFFF' : 'var(--ink)',
                        borderColor: on ? 'var(--ink)' : 'var(--line-strong)',
                      }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ default: { duration: 0.2, ease: EASE_OUT }, scale: SPRING }}
                    >
                      {f}
                    </motion.button>
                  );
                })}
              </div>
              <p className="small">Tell us your pick and we'll check it's in stock.</p>
            </fieldset>

            <div className="order">
              <OrderButton message={message} block />
              <p className="hint">This opens WhatsApp with your message already written. You just press send.</p>
            </div>

            <dl className="specs">
              <div>
                <dt>Item code</dt>
                <dd>
                  {code}
                  <span>Tell us this code when you order.</span>
                </dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{SINGLE[product.kind]}</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <section className="related" aria-labelledby="more-pieces">
          <h2 id="more-pieces">More you might like</h2>
          <div className="grid-products">
            {related.map((p) => (
              <Reveal key={p.id} stagger>
                <ProductCard product={p} showNew onOpen={(e) => go(`/product/${p.id}`, e)} />
              </Reveal>
            ))}
          </div>
        </section>
      </div>

      {/* On phones the order button stays in reach while you look at the photo and details. */}
      <div className="order-bar">
        <span className="order-bar__name">{product.name}</span>
        <OrderButton message={message} size="small" />
      </div>
    </>
  );
});
