import { memo, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import type { Go, GoSection } from '../App';
import { CATEGORIES, PRODUCTS, productCode } from '../data/products';
import { ABOUT_PHOTO, HERO_PHOTO } from '../data/photos';
import { ABOUT_TEXT, GOOD_TO_KNOW, SHOP, orderMessage } from '../data/shop';
import { CategoryCard } from '../components/CategoryCard';
import { Photo } from '../components/Photo';
import { ProductCard } from '../components/ProductCard';
import { Footer } from '../components/Footer';
import { Reveal } from '../components/Reveal';
import { darkProps, outlineProps } from '../motion';

const STEPS = [
  { title: 'Choose a piece', text: 'Open it to see it up close.' },
  { title: 'Tap "Order on WhatsApp"', text: 'It opens a chat with your message already written. You just press send.' },
  { title: 'We reply', text: "We tell you the price and what's in stock, then agree delivery and payment with you in the chat." },
];

interface Props {
  go: Go;
  goSection: GoSection;
}

export const HomeScreen = memo(function HomeScreen({ go, goSection }: Props) {
  const openAll = (e: MouseEvent<HTMLElement>) => go('/collection/all', e);
  const newArrivals = PRODUCTS.filter((p) => p.isNew);
  const example = PRODUCTS.find((p) => p.id === 'n2') ?? PRODUCTS[0];

  return (
    <>
      <div className="header-spacer" />

      {/* ---------- Welcome ---------- */}
      <section className="hero" aria-label="Welcome">
        <div className="container split hero__inner">
          <div className="hero__copy">
            <Reveal as="h1" delay={0.05}>
              <span className="nowrap">Western-style</span> jewellery you can order on WhatsApp
            </Reveal>
            <Reveal as="p" className="lead" delay={0.12}>
              Necklaces, earrings, bangles and rings. They look like the real thing and cost a lot less. Pick what you like, tap one button and chat with us.
            </Reveal>
            <Reveal className="hero__actions" delay={0.2}>
              <motion.button type="button" className="btn btn--dark" onClick={openAll} {...darkProps}>
                See the jewellery
              </motion.button>
              <motion.button type="button" className="btn btn--outline" onClick={(e) => goSection('how', e)} {...outlineProps}>
                How to order
              </motion.button>
            </Reveal>
            <Reveal as="p" className="small" delay={0.28}>
              No account and no card details. Just a chat.
            </Reveal>
          </div>
          <Reveal className="hero__photo" delay={0.1}>
            <Photo src={HERO_PHOTO} alt="Someone wearing a fine gold chain necklace" eager />
          </Reveal>
        </div>
      </section>

      {/* ---------- Shop by type ---------- */}
      <section className="band" aria-labelledby="by-type">
        <div className="container">
          <h2 id="by-type" className="section-title">
            Shop by type
          </h2>
          <div className="grid-cats">
            {CATEGORIES.map((c) => (
              <Reveal key={c.key} stagger>
                <CategoryCard category={c} count={PRODUCTS.filter((p) => p.kind === c.key).length} onOpen={(e) => go(`/collection/${c.slug}`, e)} />
              </Reveal>
            ))}
          </div>

          <div className="section-title section-title--split section-title--gap">
            <h2 id="new-arrivals">New arrivals</h2>
            <button type="button" className="link-btn" onClick={openAll}>
              See everything
            </button>
          </div>
          <div className="grid-products grid-products--four">
            {newArrivals.map((p) => (
              <Reveal key={p.id} stagger>
                <ProductCard product={p} onOpen={(e) => go(`/product/${p.id}`, e)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How to order ---------- */}
      <section className="band band--blush" id="how" aria-labelledby="how-to-order">
        <div className="container split">
          <div className="how__intro">
            <h2 id="how-to-order">How to order</h2>
            <p className="lead">You don't need an account. You chat with us on WhatsApp and we do the rest.</p>
          </div>
          <div>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li key={s.title} className="step">
                  <span className="step__n">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="sample">
              <p className="small">This is the message we write for you. You only press send.</p>
              <p className="sample__message">{orderMessage(example.name, productCode(example), 'Gold tone')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="band" aria-labelledby="about">
        <div className="container split split--flip about">
          <div className="about__photo">
            <Photo src={ABOUT_PHOTO} alt="Gold chains and hoop earrings on a pink and white background" />
          </div>
          <div className="about__text">
            <h2 id="about">About {SHOP.name}</h2>
            {ABOUT_TEXT.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <div className="container">
          <dl className="facts">
            {GOOD_TO_KNOW.map((f) => (
              <div key={f.title}>
                <dt>{f.title}</dt>
                <dd>{f.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Footer go={go} goSection={goSection} />
    </>
  );
});
