import { memo, useEffect, useRef, useState, type MouseEvent } from 'react';
import type { Go, View } from '../App';
import { TONES, WHATSAPP_URL, catLabel, getProduct, productCode, relatedTo, type ToneKey } from '../data/products';
import { ArrowLeft, ChatIcon } from '../components/Icons';
import { CropImage } from '../components/CropImage';
import { ProductCard } from '../components/ProductCard';

interface Props {
  productId: string;
  prev: View;
  go: Go;
  back: () => void;
  onAdd: () => void;
}

export const ProductScreen = memo(function ProductScreen({ productId, prev, go, back, onAdd }: Props) {
  const product = getProduct(productId);
  const related = relatedTo(product);
  const [tone, setTone] = useState<ToneKey>('gold');
  const [addedId, setAddedId] = useState<string | null>(null);
  const timer = useRef<number>();
  const activeTone = TONES.find((t) => t.key === tone) ?? TONES[0];

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const addToBag = () => {
    onAdd();
    setAddedId(product.id);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAddedId(null), 1600);
  };

  const onWhatsApp = (e: MouseEvent<HTMLAnchorElement>) => {
    if (WHATSAPP_URL === '#') e.preventDefault(); // placeholder until the real link is added
  };

  return (
    <>
      <div className="header-spacer" />
      <div className="section" style={{ paddingTop: 32, paddingBottom: 96, display: 'flex', flexDirection: 'column', gap: 32 }}>
        <button
          type="button"
          className="plain-btn jk-link"
          onClick={back}
          style={{
            padding: '10px 0', color: '#CDB78D', fontSize: 14, letterSpacing: '0.06em', display: 'flex',
            alignItems: 'center', gap: 8, alignSelf: 'flex-start', minHeight: 44,
          }}
        >
          <ArrowLeft />
          {prev === 'home' ? 'Back to home' : 'Back to collection'}
        </button>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48, alignItems: 'flex-start' }}>
          <div
            style={{
              flex: '1 1 460px', minWidth: 0, aspectRatio: '1 / 1', maxHeight: 620, background: '#1A1512',
              border: '1px solid rgba(216, 182, 122, 0.18)', borderRadius: 6, position: 'relative', overflow: 'hidden',
            }}
          >
            <CropImage
              key={product.id}
              src={product.src}
              pos={product.pos}
              s={product.s}
              alt={product.name}
              eager
              style={{ position: 'absolute', inset: 0, filter: activeTone.filter, transition: 'filter 0.6s ease' }}
            />
          </div>

          <div style={{ flex: '1 1 360px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 22 }}>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.26em', color: '#D8B67A' }}>{catLabel(product.kind).toUpperCase()}</span>
            <h1 style={{ margin: 0, fontFamily: 'var(--serif)', fontWeight: 500, fontSize: 'clamp(38px, 4vw, 56px)', lineHeight: 1.05 }}>{product.name}</h1>
            <span style={{ fontSize: 24, fontWeight: 600, color: '#D8B67A' }}>[PRICE]</span>
            <p style={{ margin: 0, color: '#CDB78D', fontSize: 16, lineHeight: 1.7 }}>
              [Short description: material, length or size, closure and care.]
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>
                Finish: <span style={{ color: '#CDB78D', fontWeight: 500 }}>{activeTone.label}</span>
              </span>
              <div role="group" aria-label="Choose finish" style={{ display: 'flex', gap: 14 }}>
                {TONES.map((t) => {
                  const on = t.key === tone;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      aria-label={t.label}
                      aria-pressed={on}
                      onClick={() => setTone(t.key)}
                      style={{
                        appearance: 'none', width: 44, height: 44, borderRadius: '50%', border: 0, padding: 0, cursor: 'pointer',
                        background: t.swatch,
                        boxShadow: on ? '0 0 0 3px #15110E, 0 0 0 5px #D8B67A' : '0 0 0 1px rgba(243, 234, 217, 0.25)',
                        transition: 'box-shadow .3s',
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 6 }}>
              <button type="button" className="btn-gold jk-btn" onClick={addToBag} style={{ padding: '16px 32px', flex: '1 1 180px' }}>
                <span aria-live="polite">{addedId === product.id ? 'Added to bag' : 'Add to bag'}</span>
              </button>
              <a className="btn-ghost jk-ghost" href={WHATSAPP_URL} onClick={onWhatsApp} style={{ letterSpacing: 0, flex: '1 1 180px' }}>
                <ChatIcon />
                Order on WhatsApp
              </a>
            </div>

            <dl
              style={{
                margin: '8px 0 0', display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '12px 24px', fontSize: 14,
                borderTop: '1px solid rgba(216, 182, 122, 0.18)', paddingTop: 20,
              }}
            >
              <dt style={{ color: '#CDB78D' }}>Style</dt>
              <dd style={{ margin: 0 }}>{catLabel(product.kind)}</dd>
              <dt style={{ color: '#CDB78D' }}>Finish</dt>
              <dd style={{ margin: 0 }}>{activeTone.label}</dd>
              <dt style={{ color: '#CDB78D' }}>Product code</dt>
              <dd style={{ margin: 0 }}>{productCode(product)}</dd>
            </dl>
          </div>
        </div>

        <h2 style={{ margin: '40px 0 0', fontFamily: 'var(--serif)', fontWeight: 500, fontSize: 36 }}>You may also like</h2>
        <div className="grid grid-products" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}>
          {related.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={(e) => go(`/product/${p.id}`, e)} />
          ))}
        </div>
      </div>
    </>
  );
});
