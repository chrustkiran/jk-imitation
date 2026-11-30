# JK Western imitation jewellery (demo)

Vite + React + TypeScript + Framer Motion + React Router.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Make it yours
- `src/data/shop.ts`: **start here.** Your shop name and the two letters of its hallmark
  (`mark`), your WhatsApp number (every "Order on WhatsApp"
  button opens a chat with it, with the message already written), phone, Instagram,
  address, opening hours, currency, delivery and payment wording, and when the splash
  screen plays. Anything left empty is hidden or replaced by plain wording, so the site
  never shows a gap. Until the WhatsApp number is added, the buttons say so instead of
  doing nothing. The "About" and "Good to know" wording is in the same file; it is draft
  text, so change it to your own words.
- `src/data/products.ts`: the pieces. Name, one sentence about the piece, `isNew`, and
  optionally a `price`. A piece with no price shows "Message us for the price".

## Photos
The photos in `src/assets/` are free stand-ins from Unsplash (see `src/assets/CREDITS.md`),
so the shop looks real while your own photos are being taken. The shop's own necklace
(`products/n1.png`) is the only real one.

**To use your own photo, replace the file with the same name** (`products/e1.jpg`,
`hero/hero.jpg`, ...). A `.jpg`, `.png` or `.webp` is fine. No code changes are needed:
photos are found by file name. To add a new piece, add it in `products.ts` and put a
photo named after its `id` in `src/assets/products/`. A piece without a photo is left
out of the shop. Square photos on a plain background work best.

The splash screen builds the necklace from `products/n1.png` (a cut-out with a
transparent background). If you replace that file, adjust the `PARTS` shapes at the top
of `src/components/Splash.tsx` to match, or set `splash: 'off'` in `shop.ts`.

## Look and feel
Everything about the look is a token at the top of `src/styles.css`: the palette, the
type scale and the spacing.

- **Colour:** soft pink and gold. White pages, pale pink bands, warm charcoal for text and
  the main buttons, a deeper rose for small accents, and a deep gold for numbers. Green is
  used for one thing only, the WhatsApp buttons, so they are easy to find.
- **Type:** Poppins only, in a few weights. It loads from Google Fonts in `index.html`.
  There is no handwriting font.
- **The logo** is a hallmark, the small stamped mark jewellers punch into a piece: "JK" in a
  gold box, with "Western" beside it (`src/components/Brand.tsx`). It is plain type, so it
  stays sharp at any size, and it is the same mark that is stamped in the splash screen
  and used for the browser-tab icon (`public/favicon.svg`).
- **No decoration for its own sake:** no gradients on the pages, glass, shadows on cards or
  pill buttons. Real photos do the work.

## The 40/60 rule and alignment
Wherever a screen has two columns, one is **40%** and the other **60%** of the width
(the `.split` class in `styles.css`). Text and headings take the 40%; photos and lists take
the 60% (the other way round on the About section and the product page, where the photo is
the 60%). Everything else is open space: sections are separated by a large, fluid gap
(`--band`) and the columns by `--split-gap`. Change those two to make the page
airier or tighter.

The header, the welcome band, "How to order", the shop page heading and the footer all start
their 60% column on the same vertical line, so a straight line runs down the page: the
header links, the welcome photo, the order steps and the footer lists all begin at the same
distance from the left. The header leaves room for the page scrollbar (`--sbw`, set in
`App.tsx`), which is what keeps it lined up with the page on computers that show one. Below
1000px wide the columns stack.

The wording is deliberately plain: "Shop", "How to order", "Order on WhatsApp", one
obvious action per page, a sample of the message that will be sent, and a Back link on
every inner page.

## Splash screen
`src/components/Splash.tsx`: the shop's own necklace builds itself. Four pieces of the
photo swing in and settle, a light runs across the gold, the "JK" hallmark is stamped under
it and "Western" rises into place beside it, letter by letter, before the screen opens onto
the shop. It covers real loading
(it waits for the fonts and the main photos, never longer than five seconds) and can be
skipped with a tap, the Skip button, Escape, Enter or Space.

- When it plays is `splash` in `src/data/shop.ts`: `'always'` (every time the site opens,
  the default), `'once'` (once per visit; add `?splash` to the address to see it again) or
  `'off'`.
- Visitors who asked for reduced motion never see it.
- The timings are a handful of constants at the top of the file. `index.html` has a plain
  boot screen in the same pink so there is never a blank page before the code loads.

## Page zoom
`src/App.tsx` keeps Home, Shop and Product stacked on top of each other. Each screen is a
scroll container, so Home keeps its scroll position. Going deeper zooms the current screen
to 2.6x and grows the next one from 0.35x, both around the tapped card's centre. Going back
reverses this around the same point. With `prefers-reduced-motion`, screens cross-fade
instead.

## Animation
All motion is Framer Motion: there are no CSS keyframes or `:hover` transitions (the one
exception is the boot screen in `index.html`, which shows before any code has loaded).
It is kept quiet: the splash, the first screenful arriving, pieces fading in as you scroll
to them, and feedback when you press something.

- `src/motion.ts`: easing curves, springs and the hover / press presets. Colours are the
  CSS variables from `styles.css`.
- `src/components/Reveal.tsx`: `<Reveal>` fades an element in when it scrolls into view
  (`stagger` offsets items that appear together, left to right).
- `src/components/ScreenContext.tsx`: each screen scrolls on its own, so reveals watch
  their screen instead of the window, and wait until the splash has opened or the zoom
  into the screen has mostly landed.
- With `prefers-reduced-motion`, there is no splash and content just fades in.

## Trying it on a phone (ngrok)
`npm run dev` prints the address it is using (usually `http://localhost:5173`; if that port is
busy it uses the next one, for example 5174). Point ngrok at **that** number:

```bash
ngrok http 5174
```

`vite.config.ts` lets the dev server answer requests that arrive through an ngrok address
(`allowedHosts`), which Vite refuses by default. That setting only affects the dev server.

Animations play the same through ngrok as anywhere else. The one thing that turns them off is
the phone's own "reduce motion" setting (on an iPhone: Settings, Accessibility, Motion, Reduce
Motion), which this site respects. To see everything on such a phone anyway, add `?motion` to the
link, for example `https://your-name.ngrok-free.app/?motion`. That switches the animations on for
that browser tab only; visitors who just open the plain link keep their own setting.
