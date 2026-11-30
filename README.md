# JK Western Imitation Jewelleries (demo)

Vite + React + TypeScript + Framer Motion + React Router.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Photos
Put the photos in `public/images/`:

- `hero-necklace.png`: home page hero (transparent background, already included)
- `gold-chains.jpg`: Necklaces/Earrings cards and several products
- `crystal-bangles.jpg`: brand section, Bangles/Rings cards and several products

## Editing content
Everything lives in `src/data/products.ts`: products, categories, photo crops
(`pos` = focus point, `s` = zoom), finishes and the WhatsApp link.
Business details still to fill in are marked `[LIKE THIS]`.

## Page zoom
`src/App.tsx` keeps Home, Collection and Product stacked on top of each other.
Each screen is a scroll container, so Home keeps its scroll position. Going
deeper zooms the current screen to 2.6x and grows the next one from 0.35x,
both around the tapped card's centre. Going back reverses this around the
same point. With `prefers-reduced-motion`, screens cross-fade instead.
