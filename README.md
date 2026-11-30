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
- **Shapes:** the welcome photo and the category photos have the arch (the rounded top of a shop
  window). In the window band the pieces are cut like gemstones (see below). Buttons and chips are
  plain rectangles with slightly rounded corners. No glass, no pill buttons, no shadows on cards.
- **The one dark band** is "the window" (the pendants on a rod). It is the shop's own charcoal, so the
  footer and the window frame the page like a shop front.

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
`src/components/Splash.tsx`: the whole screen is one gemstone.

1. On dark velvet, the cut of a brilliant is drawn in fine gold lines, centre first.
2. The stone is "polished": its facets fill with pink and gold, ring after ring.
3. A ray of light runs round it, with sparkles, and a burst of light as the "JK" hallmark is stamped
   on the table (the flat top) of the stone. "Western" rises in beside it, letter by letter.
4. The stone breaks along its facets: every piece flies outward and away, the whole thing is pushed
   toward you, and the shop is there behind it.

It covers real loading (it waits for the fonts and the main photo, never longer than five seconds) and
can be skipped with a tap, the Skip button, Escape, Enter or Space.

- When it plays is `splash` in `src/data/shop.ts`: `'always'` (every time the site opens,
  the default), `'once'` (once per visit; add `?splash` to the address to see it again) or
  `'off'`.
- Visitors who asked for reduced motion never see it.
- The cut is built from a few numbers at the top of the file (`R_TABLE`, `R_STAR`, `R_GIRDLE`) and
  the timings are the constants in `T`. The colours come from the light falling on each facet from the
  top left (`DEEP`, `PALE`, `GOLD`).
- `index.html` has a plain boot screen in the same dark velvet, so there is never a blank page or a
  flash of another colour before the code loads.

## Page zoom
`src/App.tsx` keeps Home, Shop and Product stacked on top of each other. Each screen is a
scroll container, so Home keeps its scroll position. Going deeper zooms the current screen
to 2.6x and grows the next one from 0.35x, both around the tapped card's centre. Going back
reverses this around the same point. With `prefers-reduced-motion`, screens cross-fade
instead.

## The window (pendants on a rod)
`src/components/JewelRail.tsx` shows the pieces the way a jeweller shows stones: each one hangs as a
pendant from a slim gold rod on a single fine chain, cut in the shape of a gem (pear, oval, round,
cushion, emerald, marquise) with a gold setting, claws and a bail. The photo of the piece is set
inside the stone. It is a small physics simulation, not a canned animation:

- **Light:** move the mouse along the rod (or tap, on a phone) and the pendant under it is lit by a
  spotlight, and its facets, a hint of colour and a streak of shine appear, while the others stay in
  the shade. With nothing touched, the pendants light up one by one by themselves until you take over.
- **Swing:** every pendant is a pendulum, driven by how fast its hook moves. Brushing, dragging and
  neighbours knocking into each other all make them swing differently every time.
- **Drag:** pull a pendant along the rod and it pushes its neighbours; let go and it carries on
  with the speed of your hand. Arrow keys move the light, Enter opens the piece.
- **Phones:** on a narrow screen the window becomes a swipeable carousel with one pendant in the light.
  The first tap lights a piece; a second tap opens it.
- **Opening a piece** goes to its page, with the same zoom as every other page change.

To change what hangs there, edit `WINDOW` at the top of `src/screens/HomeScreen.tsx`: for each
piece, its product id, the cut of the stone and how long its chain is (mixed lengths look hung by
hand). The photos are the ordinary product photos. The stone shapes are drawn in `GEMS` at the top of
`JewelRail.tsx`. The loop only runs while something is moving, and with "reduce motion" nothing
swings: the light just switches.

## Animation
Everything you see animate is Framer Motion, with two exceptions: the physics loop of the rail
above (it needs to run every frame while something swings), and the boot screen in `index.html`,
which shows before any code has loaded. There are no CSS keyframes or `:hover` transitions.

What moves, and where:

- **Splash screen** (`Splash.tsx`), then a page change that zooms from the card you tapped.
- **Headlines** (`Words.tsx`): the words rise into place one by one, each from behind its own line.
- **Welcome photo:** an arch that rises into place, with a gold outline that fades in behind it. The about
  photo is uncovered from the side. Nothing on the home page scrolls or runs by itself, apart from the
  window's pendants lighting up one by one until you touch them.
- **Buttons** (`Magnetic.tsx`) lean toward the mouse; **photos** (`Tilt.tsx`) lean toward it too, with
  a glint of light that follows it. Mouse only.
- **How to order:** the three numbers fill with gold as you reach them, a gold line draws itself
  between them, and a sample chat (`ChatDemo.tsx`) plays out: the message types itself, is sent, the shop
  is seen typing, and answers. It shows customers who have never ordered online what will happen.
- **A thin gold line under the header** follows how far down the page you are.
- **Footer:** small on purpose. The shop's name is part of its content (the logo, a line about help, the
  copyright), and the links run along single lines.
- **Product page zoom** (`ProductZoom.tsx`): jewellery has to be looked at closely. With a mouse, move over
  the photo and it magnifies 2.4 times under the pointer. On a phone, tap the photo to zoom in where you
  tapped, drag to look around (the page does not scroll meanwhile), tap again to zoom out. A round
  button in the corner does the same for keyboard and screen-reader users. A small hint on the photo says
  which one applies, until it has been used.
- **Home button and logo:** always take you to the top of the home page. (A normal "back" returns you
  to where you were.)

The building blocks:

- `src/motion.ts`: easing curves, springs and the hover / press presets. Colours are the CSS
  variables from `styles.css`.
- `src/components/Reveal.tsx` and `useReveal.ts`: fade an element in when it scrolls into view
  (`stagger` offsets items that appear together, left to right).
- `src/components/ScreenContext.tsx`: each screen scrolls on its own, so reveals watch
  their screen instead of the window, and wait until the splash has opened or the zoom
  into the screen has mostly landed.
- With `prefers-reduced-motion`, there is no splash and nothing zooms, swings, tilts or drifts; content
  just fades in.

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
