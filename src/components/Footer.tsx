import type { MouseEvent } from 'react';
import type { Go, GoSection } from '../App';
import { CATEGORIES } from '../data/products';
import { SHOP, questionMessage } from '../data/shop';
import { Brand } from './Brand';
import { OrderButton } from './OrderButton';

/**
 * A small footer. The shop's name is part of its content (the logo, the line about help, and the
 * copyright), not a banner of its own, and the links run along single lines.
 */
export function Footer({ go, goSection }: { go: Go; goSection: GoSection }) {
  const open = (path: string) => (e: MouseEvent<HTMLElement>) => go(path, e);
  // Only the details the shop has filled in (src/data/shop.ts) are shown.
  const contact = [
    SHOP.phone && { label: 'Phone', value: SHOP.phone },
    SHOP.instagram && { label: 'Instagram', value: SHOP.instagram, href: SHOP.instagramUrl },
    SHOP.address && { label: 'Find us', value: SHOP.address },
    SHOP.hours && { label: 'Open', value: SHOP.hours },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <footer className="footer" id="contact">
      <div className="container split footer__grid">
        <div className="footer__about">
          <Brand tone="light" />
          <p>Not sure what to pick? Message us and we'll help you choose.</p>
          <OrderButton message={questionMessage} tone="light" size="small" label="Chat on WhatsApp" />
        </div>

        {/* The links sit in the wide column, starting where the header's links start */}
        <div className="footer__links">
          <div className="footer__row">
            <h2>Shop</h2>
            <ul className="footer__list">
              <li>
                <button type="button" onClick={open('/collection/all')}>
                  All jewellery
                </button>
              </li>
              {CATEGORIES.map((c) => (
                <li key={c.key}>
                  <button type="button" onClick={open(`/collection/${c.slug}`)}>
                    {c.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__row">
            <h2>Help</h2>
            <ul className="footer__list">
              <li>
                <button type="button" onClick={(e) => goSection('how', e)}>
                  How to order
                </button>
              </li>
              {contact.map((c) => (
                <li key={c.label}>
                  <span className="footer__label">{c.label}</span>
                  {c.href ? <a href={c.href}>{c.value}</a> : <span>{c.value}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="container footer__legal">
        <p>
          © {new Date().getFullYear()} {SHOP.name}. This is imitation jewellery, not real gold or silver.
        </p>
      </div>
    </footer>
  );
}
