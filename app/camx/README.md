# CAMX

Run `npm ci` and `npm run dev`, then open `/camx/`. Production uses the existing `npm run build` static export. No Blender source, offline viewer or API key belongs in `public`.

## Configuration

The repository supplies an Aarvath contact domain but no canonical origin. Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin before building if it differs from `https://aarvath.com`. This controls the metadata base, CAMX canonical and sitemap.

Forms are optional and off by default. The static export cannot execute a Next API route. To enable delivery:

1. Set `NEXT_PUBLIC_CAMX_ENDPOINT=/api/camx` at build time. Rebuild the site.
2. On a separate Node 20+ process, set `CAMX_ORIGIN` to the exact browser origin, with no trailing slash. Set `CAMX_FROM` to a verified Resend sender, `CAMX_TO` to Aarvath's receiving mailbox and `RESEND_API_KEY` through your server's secret manager. Start `node scripts/camx-contact.mjs`. Default loopback port is 3099, configurable via `PORT`. Never prefix server secrets with NEXT_PUBLIC.
3. Reverse proxy HTTPS POST /api/camx to that loopback service preserving the path and Origin. Overwrite X-Real-IP with the trusted client address. Apply a 4 KB body cap, a request timeout and edge rate limits. The in-memory per-process limiter allows five requests per IP per minute. Do not log request bodies.
4. Confirm the enquiry privacy text, provider terms and mailbox access and retention settings with Aarvath before accepting personal data. Test with an authorised mailbox. Only a provider response with an ID triggers acceptance. This does not verify inbox delivery or add users to a CRM.

## Visual assets and interaction

The runtime GLB is copied from CAMX. Studio and Exploded are resized WebP versions of the supplied PNGs. The renderer adapts the kit's viewer and scroll controller for one persistent canvas. Scroll distance maps to 15 viewport units across 11 chapters. The Explode clip scrubs in both directions. Showcase remains embedded. Stage navigation uses fragment links, so a reload can restore a chapter. Reduced motion uses stable camera poses and disables idle movement.

Road.tsx renders an original vector simulation. Frame is fractional clip time. Replace the road layer with licensed footage and matching time-indexed detections, crop transforms, consented examples and masks before presenting real recordings. Use the same frame source for the phone, evidence and review screens. The simulated events, scores, verification checks, wallet and decisions are illustrative local UI state only. No evidence files, police systems, payment services or ML models are connected.
