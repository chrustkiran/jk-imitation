import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { BRAND } from '../data/shop';
import { EASE_OUT, SPRING } from '../motion';
import { useScreen } from './ScreenContext';
import { useReveal } from './useReveal';

type Phase = 'idle' | 'typing' | 'sent' | 'thinking' | 'reply';

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Shows what ordering looks like, by doing it: the message types itself out, is "sent", the shop
 * is seen to be typing, and then answers. It plays once, when it scrolls into view. For customers
 * who have never ordered online, this is the whole idea in ten seconds. (With reduced motion the
 * finished conversation is shown at once.)
 */
export function ChatDemo({ message, reply }: { message: string; reply: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const state = useReveal(ref, { amount: 0.6 });
  const { reduce } = useScreen();
  const typed = useMotionValue(0);
  const shown = useTransform(typed, (v) => message.slice(0, Math.round(v)));
  const [phase, setPhase] = useState<Phase>('idle');

  useEffect(() => {
    if (!state) return;
    if (reduce) {
      typed.set(message.length);
      setPhase('reply');
      return;
    }
    let alive = true;
    const run = async () => {
      setPhase('typing');
      await new Promise<void>((resolve) => {
        animate(typed, message.length, { duration: Math.min(3.4, message.length * 0.034), ease: 'linear', onComplete: resolve });
      });
      if (!alive) return;
      await wait(380);
      if (!alive) return;
      setPhase('sent');
      await wait(800);
      if (!alive) return;
      setPhase('thinking');
      await wait(1400);
      if (!alive) return;
      setPhase('reply');
    };
    void run();
    return () => {
      alive = false;
    };
  }, [state, reduce, message, typed]);

  const sent = phase === 'sent' || phase === 'thinking' || phase === 'reply';

  return (
    <div ref={ref} className="chat" aria-label="An example of an order conversation" role="group">
      <div className="chat__bar">
        <span className="mark mark--sm">{BRAND.mark}</span>
        <span className="chat__who">
          <strong>{BRAND.word}</strong>
          <span>Replies on WhatsApp</span>
        </span>
      </div>

      <div className="chat__body">
        <motion.div
          className="bubble bubble--you"
          initial={{ opacity: 0, y: 8 }}
          animate={phase === 'idle' ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
        >
          {/* The full text is there from the start (invisible) so the bubble never changes size as it types */}
          <span className="bubble__ghost">{message}</span>
          <motion.span className="bubble__live">{shown}</motion.span>
          <span className="bubble__meta">
            <motion.span
              aria-label="Sent"
              className="bubble__ticks"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={sent ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
              transition={SPRING}
            >
              ✓✓
            </motion.span>
          </span>
        </motion.div>

        <div className="chat__reply">
          {phase === 'thinking' && (
            <motion.div className="bubble bubble--shop bubble--dots" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={SPRING} aria-label="Typing">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="dot"
                  animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                />
              ))}
            </motion.div>
          )}
          {phase === 'reply' && (
            <motion.div className="bubble bubble--shop" initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 6 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={SPRING}>
              {reply}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
