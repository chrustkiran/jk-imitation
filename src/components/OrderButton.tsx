import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { hasWhatsApp, whatsappUrl } from '../data/shop';
import { lightProps, waProps } from '../motion';
import { ChatIcon } from './Icons';

interface Props {
  /** What WhatsApp opens with, already typed. The customer only presses send. */
  message: string;
  label?: ReactNode;
  tone?: 'primary' | 'light';
  size?: 'regular' | 'small';
  block?: boolean;
}

/**
 * Opens a WhatsApp chat with the message ready to send. Until the shop's number is added in
 * src/data/shop.ts it says so, instead of doing nothing.
 */
export function OrderButton({ message, label = 'Order on WhatsApp', tone = 'primary', size = 'regular', block }: Props) {
  const [unset, setUnset] = useState(false);
  const className = ['btn', tone === 'light' ? 'btn--light' : 'btn--wa', size === 'small' && 'btn--sm', block && 'btn--block']
    .filter(Boolean)
    .join(' ');

  return (
    <span className={block ? 'order-btn order-btn--block' : 'order-btn'}>
      <motion.a
        className={className}
        href={hasWhatsApp ? whatsappUrl(message) : '#'}
        target={hasWhatsApp ? '_blank' : undefined}
        rel="noopener noreferrer"
        onClick={(e) => {
          if (!hasWhatsApp) {
            e.preventDefault();
            setUnset(true);
          }
        }}
        {...(tone === 'light' ? lightProps : waProps)}
      >
        <ChatIcon />
        <span>{label}</span>
      </motion.a>
      {unset && (
        <span role="status" className="order-btn__note">
          The shop's WhatsApp number hasn't been added yet. Add it in src/data/shop.ts and this button will open WhatsApp.
        </span>
      )}
    </span>
  );
}
