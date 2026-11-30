import { forwardRef, type MouseEvent, type ReactNode } from 'react';
import { motion, type MotionValue, type Variants } from 'framer-motion';
import type { Go, GoSection, View } from '../App';
import { SHOP, questionMessage } from '../data/shop';
import { EASE_OUT } from '../motion';
import { Brand } from './Brand';
import { OrderButton } from './OrderButton';

interface Props {
  /** Which screen is showing, so the matching link can say "you are here". */
  view: View;
  go: Go;
  goSection: GoSection;
  /** False while the splash screen is still covering the page. */
  appear: boolean;
  /** How far down the current page you have scrolled, 0 to 1: drawn as a thin gold line under the header. */
  progress: MotionValue<number>;
}

/** A header link. The underline marks the page you are on, and draws in on hover for the others. */
function NavLink({ current, onClick, children }: { current?: boolean; onClick: (e: MouseEvent<HTMLButtonElement>) => void; children: ReactNode }) {
  const line: Variants = { rest: { scaleX: current ? 1 : 0 }, hover: { scaleX: 1 } };
  return (
    <motion.button
      type="button"
      className="nav__link"
      aria-current={current ? 'page' : undefined}
      onClick={onClick}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap={{ scale: 0.97 }}
    >
      {children}
      <motion.span className="nav__line" aria-hidden="true" variants={line} transition={{ duration: 0.25, ease: EASE_OUT }} />
    </motion.button>
  );
}

export const Header = forwardRef<HTMLElement, Props>(function Header({ view, go, goSection, appear, progress }, ref) {
  return (
    <motion.header
      ref={ref}
      className="header"
      initial={{ opacity: 0 }}
      animate={{ opacity: appear ? 1 : 0 }}
      transition={{ duration: 0.5, delay: appear ? 0.15 : 0 }}
    >
      <div className="header__inner">
        <motion.button type="button" className="brand" onClick={(e) => go('/', e, { top: true })} aria-label={`${SHOP.name}, home`} whileTap={{ scale: 0.98 }}>
          <Brand />
        </motion.button>

        {/* On a wide screen the links start exactly where the page's wide column starts (the
            60% side), so the header lines up with the photos and text below it. */}
        <div className="header__right">
          <nav aria-label="Main" className="nav">
            <NavLink current={view === 'home'} onClick={(e) => go('/', e, { top: true })}>
              Home
            </NavLink>
            <NavLink current={view !== 'home'} onClick={(e) => go('/collection/all', e)}>
              Shop
            </NavLink>
            <NavLink onClick={(e) => goSection('how', e)}>How to order</NavLink>
            <NavLink onClick={(e) => goSection('contact', e)}>Contact</NavLink>
          </nav>

          <OrderButton
            message={questionMessage}
            size="small"
            label={
              <>
                Chat<span className="long"> on WhatsApp</span>
              </>
            }
          />
        </div>
      </div>
      <motion.span aria-hidden="true" className="header__progress" style={{ scaleX: progress }} />
    </motion.header>
  );
});
