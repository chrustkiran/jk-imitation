import { memo, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import type { Go, GoSection } from '../App';
import { CATEGORIES, PRODUCTS, productCode } from '../data/products';
import { ABOUT_PHOTO, HERO_PHOTO, photoUrl } from '../data/photos';
import { ABOUT_TEXT, GOOD_TO_KNOW, SHOP, orderMessage } from '../data/shop';
import { CategoryCard } from '../components/CategoryCard';
import { ChatDemo } from '../components/ChatDemo';
import { Footer } from '../components/Footer';
import { JewelRail, type GemShape, type RailPiece } from '../components/JewelRail';
import { Magnetic } from '../components/Magnetic';
import { OrderButton } from '../components/OrderButton';
import { Photo } from '../components/Photo';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { useScreen } from '../components/ScreenContext';
import { useReveal } from '../components/useReveal';
import { Words } from '../components/Words';
import { EASE_OUT, EASE_ZOOM, darkProps, ghostProps, outlineProps } from '../motion';

const STEPS = [
  { title: 'Choose a piece', text: 'Open it to see it up close.' },
  { title: 'Tap "Order on WhatsApp"', text: 'It opens a chat with your message already written. You just press send.' },
  { title: 'We reply', text: "We tell you the price and what's in stock, then agree delivery and payment with you in the chat." },
];

// The pieces in the window: which product, the cut of the stone it is set in, and how long its chain
// is (mixed lengths look hung by hand).
const WINDOW: [string, GemShape, number][] = [
  ['n1', 'pear', 1.04],
  ['e3', 'round', 0.7],
  ['n2', 'oval', 0.92],
  ['b1', 'cushion', 0.78],
  ['r1', 'emerald', 0.68],
  ['n3', 'marquise', 1.08],
];

interface WindowPiece extends RailPiece {
  about: string;
  code: string;
}

const WINDOW_PIECES: WindowPiece[] = WINDOW.flatMap(([id, shape, drop]) => {
  const p = PRODUCTS.find((x) => x.id === id);
  const image = photoUrl(id);
  return p && image ? [{ id, name: p.name, about: p.about, code: productCode(p), image, shape, drop, focus: p.focus, cutout: p.cutout }] : [];
});

interface Props {
  go: Go;
  goSection: GoSection;
}

/** The welcome photo: a tall arched window that rises into place, with a fine gold outline that fades in behind it. */
function HeroWindow() {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useScreen();
  const state = useReveal(ref, { delay: 0.1, amount: 0.2 });
  const d = state?.delay ?? 0;

  return (
    <div ref={ref} className="hero__window">
      <motion.span
        aria-hidden="true"
        className="hero__line"
        initial={{ opacity: 0, scale: reduce ? 1 : 0.94 }}
        animate={state ? { opacity: 1, scale: 1 } : { opacity: 0, scale: reduce ? 1 : 0.94 }}
        transition={{ duration: 1.1, delay: d + 0.7, ease: EASE_OUT }}
      />
      <motion.div
        className="hero__arch"
        initial={{ clipPath: reduce ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)', opacity: reduce ? 0 : 1 }}
        animate={state ? { clipPath: 'inset(0% 0 0 0)', opacity: 1 } : { clipPath: reduce ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)', opacity: reduce ? 0 : 1 }}
        transition={{ duration: reduce ? 0.5 : 1.25, delay: d, ease: EASE_ZOOM }}
      >
        <div className="hero__drift">
          <Photo src={HERO_PHOTO} alt="Someone wearing a fine gold chain necklace" eager />
        </div>
      </motion.div>
    </div>
  );
}

/**
 * The about photo: uncovered from the side as it arrives.
 *
 * The element the browser watches ("has this scrolled into view?") is the plain frame, never the
 * layer that is clipped. A browser can treat a fully clipped element as not on screen, and then
 * the photo would wait for ever and never appear.
 */
function AboutPhoto() {
  const ref = useRef<HTMLDivElement>(null);
  const { reduce } = useScreen();
  const state = useReveal(ref, { amount: 0.25 });
  const hidden = { clipPath: reduce ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)', opacity: reduce ? 0 : 1 };

  return (
    <div ref={ref} className="about__photo">
      <motion.div
        className="about__reveal"
        initial={hidden}
        animate={state ? { clipPath: 'inset(0 0% 0 0)', opacity: 1 } : hidden}
        transition={{ duration: reduce ? 0.5 : 1.1, delay: state?.delay ?? 0, ease: EASE_ZOOM }}
      >
        <div className="about__drift">
          {/* Loaded at once, not lazily: it is uncovered the moment it scrolls into view, so it must already be there */}
          <Photo src={ABOUT_PHOTO} alt="Gold chains and hoop earrings on a pink and white background" eager />
        </div>
      </motion.div>
    </div>
  );
}

/** One step. Its number fills with gold when you scroll to it. */
function Step({ n, title, text }: { n: number; title: string; text: string }) {
  const ref = useRef<HTMLLIElement>(null);
  const state = useReveal(ref, { amount: 0.8, margin: '0px 0px -18% 0px' });
  return (
    <li ref={ref} className="step">
      <motion.span
        className="step__n"
        initial={false}
        animate={
          state
            ? { backgroundColor: 'var(--gold-deep)', color: '#FFFFFF', borderColor: 'var(--gold-deep)', scale: 1 }
            : { backgroundColor: 'var(--blush-100)', color: 'var(--gold-deep)', borderColor: 'var(--gold)', scale: 0.92 }
        }
        transition={{ duration: 0.5, ease: EASE_OUT }}
      >
        {n}
      </motion.span>
      <motion.div
        className="step__text"
        initial={{ opacity: 0.35, x: 10 }}
        animate={state ? { opacity: 1, x: 0 } : { opacity: 0.35, x: 10 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      >
        <h3>{title}</h3>
        <p>{text}</p>
      </motion.div>
    </li>
  );
}

/** The three steps, joined by a gold line that draws itself down as you scroll. */
function Steps() {
  const ref = useRef<HTMLDivElement>(null);
  const { rootRef, reduce } = useScreen();
  const { scrollYProgress } = useScroll({ container: rootRef, target: ref, offset: ['start 72%', 'end 58%'] });
  const grow = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });
  // The line runs from the first number to the last one, not on to the end of the last step's text.
  const listRef = useRef<HTMLOListElement>(null);
  const [tail, setTail] = useState(0);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const last = list.lastElementChild as HTMLElement | null;
      setTail(last ? Math.max(0, last.offsetHeight - 20) : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="steps">
      <span aria-hidden="true" className="steps__track" style={{ bottom: tail }}>
        <motion.span className="steps__fill" style={{ scaleY: reduce ? 1 : grow }} />
      </span>
      <ol ref={listRef} className="steps__list">
        {STEPS.map((s, i) => (
          <Step key={s.title} n={i + 1} title={s.title} text={s.text} />
        ))}
      </ol>
    </div>
  );
}

export const HomeScreen = memo(function HomeScreen({ go, goSection }: Props) {
  const openAll = (e: MouseEvent<HTMLElement>) => go('/collection/all', e);
  const newArrivals = PRODUCTS.filter((p) => p.isNew);
  const example = PRODUCTS.find((p) => p.id === 'n2') ?? PRODUCTS[0];
  // A finger and a mouse use the window differently, so the words about it follow the device.
  const touch = useMemo(() => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(pointer: coarse)').matches, []);

  return (
    <>
      <div className="header-spacer" />

      {/* ---------- Welcome ---------- */}
      <section className="hero" aria-label="Welcome">
        <div className="container split hero__inner">
          <div className="hero__copy">
            <Words as="h1" text="Western-style jewellery you can order on WhatsApp" delay={0.05} />
            <Reveal as="p" className="lead" delay={0.5}>
              Necklaces, earrings, bangles and rings. They look like the real thing and cost a lot less. Pick what you like, tap one button and chat with us.
            </Reveal>
            <Reveal className="hero__actions" delay={0.62}>
              <Magnetic>
                <motion.button type="button" className="btn btn--dark" onClick={openAll} {...darkProps}>
                  See the jewellery
                </motion.button>
              </Magnetic>
              <Magnetic>
                <motion.button type="button" className="btn btn--outline" onClick={(e) => goSection('how', e)} {...outlineProps}>
                  How to order
                </motion.button>
              </Magnetic>
            </Reveal>
            <Reveal as="p" className="small" delay={0.72}>
              No account and no card details. Just a chat.
            </Reveal>
          </div>
          <HeroWindow />
        </div>
      </section>

      {/* ---------- The window: pieces on a rail ---------- */}
      <section className="band band--night window" aria-labelledby="window-title">
        <div className="container">
          <div className="split window__head">
            <Words as="h2" id="window-title" text="Take a look around the window" />
            <Reveal as="p" className="lead lead--night" delay={0.2}>
              {touch
                ? 'Swipe along the rail. The piece in front is the one in the light. Tap it to see it up close.'
                : 'Move your mouse along the rail and a piece comes into the light. Click it to see it up close.'}
            </Reveal>
          </div>
          <JewelRail
            items={WINDOW_PIECES}
            label="Pieces hanging in the window"
            onOpen={(p, e) => go(`/product/${p.id}`, e)}
            renderCaption={(p) =>
              p ? (
                <motion.div key={p.id} className="rail__info" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE_OUT }}>
                  <div className="rail__text">
                    <p className="rail__name">{p.name}</p>
                    <p className="rail__about">{p.about}</p>
                  </div>
                  <div className="rail__actions">
                    <motion.button type="button" className="btn btn--ghost btn--sm" onClick={(e) => go(`/product/${p.id}`, e)} {...ghostProps}>
                      See it up close
                    </motion.button>
                    <OrderButton message={orderMessage(p.name, p.code, 'Gold tone')} size="small" label="Order on WhatsApp" />
                  </div>
                </motion.div>
              ) : (
                <div className="rail__info">
                  <p className="rail__hint">{touch ? 'Tap a piece to bring it into the light.' : 'Nothing is lit yet. Move along the rail to switch a piece on.'}</p>
                </div>
              )
            }
          />
        </div>
      </section>

      {/* ---------- Shop by type ---------- */}
      <section className="band" aria-labelledby="by-type">
        <div className="container">
          <Words as="h2" id="by-type" className="section-title" text="Shop by type" />
          <div className="grid-cats">
            {CATEGORIES.map((c) => (
              <Reveal key={c.key} stagger y={24} duration={0.8}>
                <CategoryCard category={c} count={PRODUCTS.filter((p) => p.kind === c.key).length} onOpen={(e) => go(`/collection/${c.slug}`, e)} />
              </Reveal>
            ))}
          </div>

          <div className="section-title section-title--split section-title--gap">
            <Words as="h2" id="new-arrivals" text="New arrivals" />
            <button type="button" className="link-btn" onClick={openAll}>
              See everything
            </button>
          </div>
          <div className="grid-products grid-products--four">
            {newArrivals.map((p) => (
              <Reveal key={p.id} stagger y={24} duration={0.8}>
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
            <Words as="h2" id="how-to-order" text="How to order" />
            <Reveal as="p" className="lead" delay={0.15}>
              You don't need an account. You chat with us on WhatsApp and we do the rest.
            </Reveal>
          </div>
          <div>
            <Steps />
            <div className="sample">
              <p className="small">This is what it looks like. We write the first message for you; you only press send.</p>
              <ChatDemo
                message={orderMessage(example.name, productCode(example), 'Gold tone')}
                reply="Hello! Thank you for asking. Yes, we have it in gold tone. I'll send you the price and the delivery details now."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="band" aria-labelledby="about">
        <div className="container split split--flip about">
          <AboutPhoto />
          <div className="about__text">
            <Words as="h2" id="about" text={`About ${SHOP.name}`} />
            {ABOUT_TEXT.map((p, i) => (
              <Reveal as="p" key={p} delay={0.15 + i * 0.12}>
                {p}
              </Reveal>
            ))}
          </div>
        </div>
        <div className="container">
          <dl className="facts">
            {GOOD_TO_KNOW.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.12} y={18} duration={0.8}>
                <dt>{f.title}</dt>
                <dd>{f.text}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      <Footer go={go} goSection={goSection} />
    </>
  );
});
