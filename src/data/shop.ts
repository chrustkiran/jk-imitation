import type { CategoryKey } from './products';

/**
 * The shop's own details and wording. Edit this file to make the site yours.
 * Anything left empty is hidden, or replaced by plain wording, so the site never shows a gap.
 */
export const SHOP = {
  name: 'JK Western',
  /** The maker's mark shown in the logo and the splash screen. It is the start of the name. */
  mark: 'JK',
  descriptor: 'Imitation jewellery',

  /**
   * Your WhatsApp number with the country code, digits only, e.g. '94771234567'.
   * Every "Order on WhatsApp" button opens a chat with this number.
   */
  whatsapp: '',
  /** Shown in the footer, e.g. '077 123 4567' */
  phone: '',
  /** e.g. '@jkwestern', plus the link to your page */
  instagram: '',
  instagramUrl: '',
  /** e.g. '12 Main Street, Colombo' */
  address: '',
  /** e.g. 'Every day, 9am to 8pm' */
  hours: '',

  /** Goes before every price, e.g. 'Rs.' */
  currency: 'Rs.',

  /** Your own delivery and payment wording. Left empty, the plain wording below is used. */
  delivery: '',
  payment: '',

  /**
   * When the splash screen plays: 'always' (every time the site opens), 'once' (once per
   * visit) or 'off'. Visitors who asked for reduced motion never see it.
   */
  splash: 'always' as 'always' | 'once' | 'off',
};

/** The name split for the logo: the mark ("JK") and the rest of the name ("Western"). */
export const BRAND = {
  mark: SHOP.mark,
  word: SHOP.name.replace(SHOP.mark, '').trim() || SHOP.name,
};

// ---- WhatsApp ------------------------------------------------------------

const digits = SHOP.whatsapp.replace(/\D/g, '');
export const hasWhatsApp = digits.length >= 8;

/** A link that opens WhatsApp with `message` already typed. */
export const whatsappUrl = (message: string) => `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

export const orderMessage = (name: string, code: string, finish: string) =>
  `Hi! I'd like to order the ${name} (code ${code}) in ${finish.toLowerCase()}. Could you tell me the price and what's in stock? Thank you!`;
export const questionMessage = 'Hi! I have a question about your jewellery.';
export const helpMessage = "Hi! I'm looking for a piece of jewellery and would like some help choosing.";

export const formatPrice = (amount: number) => `${SHOP.currency} ${amount.toLocaleString('en')}`.trim();

// ---- Wording -------------------------------------------------------------

export const ABOUT_TEXT = [
  "We sell western-style imitation jewellery: chains, hoops, bangles and rings. It isn't real gold or silver, which is why it costs so much less.",
  "If you're not sure what suits you, send us a message and we'll help you choose.",
];

export const GOOD_TO_KNOW = [
  {
    title: 'Delivery',
    text: SHOP.delivery || "Tell us your town when you message us. We'll tell you the delivery charge and how long it takes.",
  },
  {
    title: 'Payment',
    text: SHOP.payment || "We'll explain how to pay when you order. You never type card details into this website.",
  },
  {
    title: 'Looking after your jewellery',
    text: 'Keep it dry, put perfume on first, and store each piece in a soft pouch so it keeps its shine.',
  },
];

/** What to tell customers about price and stock, by kind of piece. */
export const HELP_LINE: Record<CategoryKey, string> = {
  necklace: "Message us and we'll tell you the price, the length and what's in stock.",
  earrings: "Message us and we'll tell you the price and what's in stock.",
  bangle: "Tell us your size when you message us. We'll check it's in stock and tell you the price.",
  ring: "Tell us your size when you message us. We'll check it's in stock and tell you the price.",
};
