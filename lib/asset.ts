/** Media lives in /public/media. NEXT_PUBLIC_MEDIA_BASE lets you move it to a CDN. */
const BASE = process.env.NEXT_PUBLIC_MEDIA_BASE ?? '/media/'
export const media = (file: string) => `${BASE}${file}`
