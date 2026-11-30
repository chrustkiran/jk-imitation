import { memo, type MouseEvent, type ReactNode } from 'react';
import type { Go } from '../App';
import { CATEGORIES, PHOTOS, PRODUCTS } from '../data/products';
import { ArrowRight, CardIcon, ChatIcon, Sparkle, TruckIcon } from '../components/Icons';
import { CropImage } from '../components/CropImage';
import { ProductCard } from '../components/ProductCard';
import { Footer } from '../components/Footer';

const MARQUEE = ['Necklaces', 'Earrings', 'Bangles', 'Rings'];

interface Props {
  go: Go;
  reduce: boolean;
}

export const HomeScreen = memo(function HomeScreen({ go, reduce }: Props) {
  const openAll = (e: MouseEvent<HTMLElement>) => go('/collection/all', e);
  const newArrivals = PRODUCTS.filter((p) => p.isNew);

  const scrollToNew = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById('new')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <>
      <div className="header-spacer" />

      {/* ---------- Hero ---------- */}
      <section
        className="section"
        style={{ paddingTop: 56, paddingBottom: 64, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 48 }}
      >
        <div style={{ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 28 }}>
          <p className="jk-rise jk-d1" style={{ margin: 0, fontSize: 12, fontWeight: 600, letterSpacing: '0.3em', color: '#D8B67A' }}>
            NEW SEASON · THE WESTERN EDIT
          </p>
          <h1
            style={{
              margin: 0, fontFamily: 'var(--serif)', fontWeight: 500, fontSize: 'clamp(46px, 6.2vw, 88px)',
              lineHeight: 1.02, letterSpacing: '-0.01em',
            }}
          >
            <span className="jk-rise jk-d2" style={{ display: 'block' }}>Jewellery that</span>
            <span className="jk-shimmer" style={{ display: 'block', fontStyle: 'italic', paddingBottom: '0.06em' }}>catches the light.</span>
          </h1>
          <p className="jk-rise jk-d4" style={{ margin: 0, maxWidth: 480, fontSize: 18, lineHeight: 1.65, color: '#CDB78D' }}>
            Statement necklaces, everyday hoops and stackable bangles. Western styles you can wear from morning coffee to evening plans.
          </p>
          <div className="jk-rise jk-d5" style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            <button type="button" className="btn-gold jk-btn" onClick={openAll}>
              Explore the collection
              <ArrowRight />
            </button>
            <a className="btn-ghost jk-ghost" href="#new" onClick={scrollToNew}>
              New arrivals
            </a>
          </div>
        </div>

        <div className="jk-rise jk-d2 hero-visual" style={{ flex: '1 1 380px', minWidth: 0, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'relative', width: 'min(500px, 100%)', aspectRatio: '1 / 1' }}>
            <div
              className="jk-glow"
              aria-hidden="true"
              style={{
                position: 'absolute', inset: '14%', borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(216, 182, 122, 0.22), rgba(216, 182, 122, 0) 70%)',
              }}
            />
            <svg className="jk-orbit" viewBox="0 0 500 500" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <circle cx="250" cy="250" r="226" fill="none" stroke="#D8B67A" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="2 9" />
              <circle cx="250" cy="250" r="176" fill="none" stroke="#D8B67A" strokeOpacity="0.16" strokeWidth="1" />
              <circle cx="250" cy="24" r="5" fill="#D8B67A" />
              <circle cx="476" cy="250" r="3.5" fill="#E7B9A8" />
              <circle cx="90" cy="410" r="4" fill="#D8B67A" fillOpacity="0.7" />
            </svg>
            <div className="jk-float hero-necklace" style={{ position: 'absolute', left: '13%', top: '5%', width: '74%', aspectRatio: '505 / 607' }}>
              <img
                className="jk-necklace-in"
                src={PHOTOS.heroNecklace}
                alt="Gold necklace with crystal-set twists and a pavé drop pendant"
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              />
            </div>
            <Sparkle style={{ left: '6%', top: '12%', width: 28, height: 28 }} />
            <Sparkle style={{ left: '84%', top: '8%', width: 18, height: 18, animationDelay: '0.8s' }} />
            <Sparkle fill="#E7B9A8" style={{ left: '88%', top: '66%', width: 24, height: 24, animationDelay: '1.6s' }} />
            <Sparkle style={{ left: '10%', top: '76%', width: 16, height: 16, animationDelay: '2.2s' }} />
          </div>
        </div>
      </section>

      {/* ---------- Marquee ---------- */}
      <div aria-hidden="true" style={{ overflow: 'hidden', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', padding: '22px 0' }}>
        <div
          className="jk-marquee marquee-track"
          style={{
            display: 'flex', width: 'max-content', gap: 48, fontFamily: 'var(--serif)', fontSize: 30,
            fontStyle: 'italic', color: '#D8B67A', whiteSpace: 'nowrap',
          }}
        >
          {Array.from({ length: 4 }).flatMap((_, r) =>
            MARQUEE.flatMap((w) => [<span key={`${r}-${w}`}>{w}</span>, <span key={`${r}-${w}-s`}>✦</span>]),
          )}
        </div>
      </div>

      {/* ---------- Shop by style ---------- */}
      <section className="section" style={{ paddingTop: 96, paddingBottom: 48, display: 'flex', flexDirection: 'column', gap: 36 }}>
        <div className="section-head">
          <h2 className="h2">Shop by style</h2>
          <p style={{ margin: 0, maxWidth: 380, color: '#CDB78D', fontSize: 16, lineHeight: 1.6 }}>
            Tap a style and the page zooms straight into that collection.
          </p>
        </div>
        <div className="grid grid-cats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {CATEGORIES.map((c) => {
            const count = PRODUCTS.filter((p) => p.kind === c.key).length;
            return (
              <button key={c.key} type="button" className="card jk-card" onClick={(e) => go(`/collection/${c.slug}`, e)}>
                <div className="card-photo" style={{ aspectRatio: '4 / 5' }}>
                  <div className="jk-zoom">
                    <CropImage src={c.src} pos={c.pos} s={c.s} alt="" />
                  </div>
                </div>
                <div className="cat-body" style={{ padding: '18px 20px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span className="cat-label" style={{ fontFamily: 'var(--serif)', fontSize: 26, fontWeight: 500 }}>{c.label}</span>
                    <span style={{ fontSize: 13, color: '#CDB78D' }}>{count} pieces</span>
                  </span>
                  <span className="arrow-circle">
                    <ArrowRight sw={1.8} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ---------- New arrivals ---------- */}
      <section id="new" className="section" style={{ paddingTop: 64, paddingBottom: 64, display: 'flex', flexDirection: 'column', gap: 36, scrollMarginTop: 'var(--header-h)' }}>
        <div className="section-head">
          <h2 className="h2">New arrivals</h2>
          <button
            type="button"
            className="jk-ghost"
            onClick={openAll}
            style={{
              appearance: 'none', background: 'none', border: '1px solid rgba(216, 182, 122, 0.4)', borderRadius: 999,
              color: '#F2DFB4', font: 'inherit', fontSize: 14, fontWeight: 600, padding: '12px 22px', minHeight: 44, cursor: 'pointer',
              transition: 'border-color .25s, color .25s',
            }}
          >
            View all pieces
          </button>
        </div>
        <div className="grid grid-products" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}>
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} showNew onOpen={(e) => go(`/product/${p.id}`, e)} />
          ))}
        </div>
      </section>

      {/* ---------- Service points ---------- */}
      <section className="section" style={{ paddingTop: 32, paddingBottom: 64 }}>
        <div
          style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 1,
            background: 'var(--line)', border: '1px solid var(--line)', borderRadius: 6, overflow: 'hidden',
          }}
        >
          <ServicePoint icon={<TruckIcon />} title="Delivery" text="[Delivery areas and timing]" />
          <ServicePoint icon={<CardIcon />} title="Payment" text="[Cash on delivery / card / bank transfer]" />
          <ServicePoint icon={<ChatIcon size={28} color="#D8B67A" sw={1.5} />} title="Easy ordering" text="Order on the site, WhatsApp or Instagram" />
        </div>
      </section>

      {/* ---------- Brand ---------- */}
      <section className="section" style={{ paddingTop: 64, paddingBottom: 96, display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'center' }}>
        <div style={{ flex: '1 1 460px', minWidth: 0, aspectRatio: '3 / 2', borderRadius: 6, overflow: 'hidden', border: '1px solid rgba(216, 182, 122, 0.25)' }}>
          <img
            className="jk-kenburns"
            src={PHOTOS.crystalBangles}
            alt="Crystal-set gold bangles, rings and earrings"
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
        <div style={{ flex: '1 1 360px', display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'flex-start' }}>
          <h2
            style={{
              margin: 0, fontFamily: 'var(--serif)', fontWeight: 400, fontStyle: 'italic',
              fontSize: 'clamp(34px, 4vw, 54px)', lineHeight: 1.12, color: '#F2DFB4',
            }}
          >
            Western styles, made to be worn every day.
          </h2>
          <p style={{ margin: 0, color: '#CDB78D', fontSize: 17, lineHeight: 1.7 }}>
            [Brand story: who JK is, where the pieces come from, and what makes them different.]
          </p>
          <button type="button" className="btn-gold jk-btn" style={{ letterSpacing: 0 }} onClick={openAll}>
            Browse all pieces
          </button>
        </div>
      </section>

      <Footer />
    </>
  );
});

function ServicePoint({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div style={{ background: '#15110E', padding: 28, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
      <span style={{ flex: 'none', display: 'flex' }}>{icon}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <span style={{ fontWeight: 700, fontSize: 16 }}>{title}</span>
        <span style={{ color: '#CDB78D', fontSize: 14, lineHeight: 1.5 }}>{text}</span>
      </div>
    </div>
  );
}
