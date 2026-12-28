#!/bin/sh
# Optional: bundles the same components into preview/dist without Next.js. Needs: npm i -D esbuild
set -e
cd "$(dirname "$0")/.."
OUT=preview/dist
mkdir -p $OUT/media
npx esbuild preview/main.tsx --bundle --jsx=automatic --alias:@=. --define:process.env.NODE_ENV='"production"' --define:process.env.NEXT_PUBLIC_MEDIA_BASE='"media/"' --target=es2020 --minify --outfile=$OUT/site.js
cp app/globals.css $OUT/site.css
cp public/media/* $OUT/media/
cp preview/index.html $OUT/index.html
