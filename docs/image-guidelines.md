# Image guidelines

## Production direction

Use photorealistic, naturally lit Nepal travel photography with authentic contemporary people, real homes, lived-in textures and geographically believable landscapes. Favor candid hospitality over posed handshakes. Avoid fantasy mountains, impossible architecture, oversaturated HDR, artificial faces, embedded text, logos and watermarks.

## Ratios and delivery

- Homepage hero: 1920×900 WebP, wide negative space for HTML copy, subject safe in center/right mobile crop.
- Campaign banner: 1600×800 WebP, subject safe in center/left with copy space.
- Destination card: 4:5 or 3:4.
- Listing card: 4:3.
- Listing gallery: one large image plus four supporting images on desktop; 4:3 snap carousel on mobile.
- Profile cover: wide 16:5–16:6 with avatar-safe lower edge.

Use Next.js `Image`, meaningful alt text, known aspect ratios and accurate `sizes`. Only the above-fold homepage/marketing hero uses `priority`; below-fold imagery remains lazy by default. Generated sources are converted to quality-84 WebP. Do not bake headings or calls to action into images.

Current generated project assets:

- `/public/images/homepage-hero.webp` — 1920×900, approximately 169 KB.
- `/public/images/become-host-banner.webp` — 1600×800, approximately 137 KB.

Destination cards prefer actual published listing photographs. The homepage hero is only a visual fallback when a destination has no eligible listing photo; it does not imply an available host count.
