# Mellorow, Version 2

A website lit by one candle. Lighting the wick in the first photograph turns the whole site from daylight to candlelight.

Version 1 is untouched. This is a separate project.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

Needs Node 20.9 or newer.

## Put it on Vercel

1. Push this folder to a **new** GitHub repository, so Version 1 stays as it is.
2. In Vercel, choose Add New, Project, and import that repository. No settings are needed.
3. Optional: set `NEXT_PUBLIC_SITE_URL` to your final address, for link previews.

## Change things

| What | Where |
| --- | --- |
| Pieces, prices, collections, copy, moments, papers and ribbons | `lib/content.ts` |
| WhatsApp number, Instagram, email | `BRAND` in `lib/content.ts` |
| WhatsApp message wording | `lib/whatsapp.ts` |
| Colours, both day and candle | top of `app/globals.css` |
| Photographs | `public/media` |

### Turning a concept into a real piece

In `lib/content.ts`, set `available: true` and add `price`, `details` and `variants`. It moves out of the sketchbook, shows its price and gets the normal enquiry message.

### Using your own photographs

Each picture has a daylight file (`p1-day.webp`), an optional candlelit file (`p1-lit.webp`) and a 720 px version of each (`-s`). Replace the files using the same names. Then update the picture's line in `lib/photos.ts`:

- `w`, `h`: size in pixels
- `flames`: where the wick tip is, in percent from the left and top, and the flame height in percent of the picture. Use `[]` for no flame.

For the best effect, photograph each piece twice from a tripod: once in daylight, once lit only by its own flame.

`hero*`, `w1*` and `gift*` are layered for live relighting. To replace the hero with an ordinary photograph, use `<Photo>` in place of `<Scene>` in `components/Hero.tsx`.

## How it is built

- Next.js (App Router), React, TypeScript, and one plain stylesheet. No animation library: a small shared frame loop drives everything (`lib/motion.ts`), and native scrolling is never taken over.
- `lib/relight.ts` relights a photograph in WebGL from separate sun, sky and candle exposures. Without WebGL it falls back to two still pictures.
- `preview/` bundles the same components without Next.js. It is not needed for deployment and can be deleted.
- Reduced-motion settings are respected throughout.
