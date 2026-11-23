# Brand assets (`public/brand`)

Static brand files served by the site and reused by the TEDxNewy asset library.
Keep names stable: several are referenced by absolute URL (e.g. the email
signature and JSON-LD), so renaming or removing them breaks live links.

## Logos

| File | What it is | Used by |
|---|---|---|
| `tedxnewy-black.png` | Primary TEDxNewy horizontal lockup, red + dark wordmark. For **light** backgrounds. | Nav (light routes), JSON-LD `logo`, email signature, brand portal |
| `tedxnewy-white.png` | Reversed lockup, red + white wordmark. For **dark** backgrounds. | Nav (dark routes) |

The full lockup set (Standard / Salon / Youth event formats, in black / white /
mono colourways, as PNG **and** SVG) lives in the separate asset library and is
mirrored under `public/brand/lockups` for the team brand portal. See that folder
for the complete set and the Logo Usage Guide.

### `public/brand/media`

Tight-cropped (zero padding) copies of the Standard and Tagline
(Horizontal, Vertical) lockups in black / white / mono, PNG and SVG, used by
the public `/media` page and the site footer. **Generated, do not edit by
hand**: run `node scripts/build-media-logos.cjs` after changing anything in
`lockups/`. The originals in `lockups/` are left untouched (the internal
`/team-brand` portal uses them). Salon and Youth lockups have no cropped
copy.

The same folder holds the **"Ideas change everything." tagline lockup**
(added 2026-09-27), named the same way:
`TEDxNewy-Tagline-{Horizontal|Vertical}-{black|white|mono}.png`, where `black`
is for light backgrounds, `white` for black ones and `mono` (all white) for
red. PNG and SVG for both orientations (SVGs added 2026-09-29, listed in
`TAGLINE_SVG` in `lib/brand-portal-data.ts`).

## Social icons (`public/brand/social`)

Two colourways of the same marks, for two different backgrounds:

| File(s) | Colour | For | Used by |
|---|---|---|---|
| `instagram.png`, `linkedin.png`, `tiktok.png` | **White** | Dark backgrounds | Site footer (dark) |
| `facebook-red.png`, `instagram-red.png`, `linkedin-red.png` | **TED red** (`#e62b1e`) | Light backgrounds | **Email signature** (`lib/signature.ts`, asset library template) and the team brand portal |

The `-red` icons were added on 2026-06-30 specifically so the TEDxNewy email
signature renders correctly on a white email background (the white icons would be
invisible there). They are ink/colour-recoloured from the white source icons.

## Email signature images (`public/brand/sig`)

Referenced by absolute URL from sent mail, so keep names stable.

| File | What it is | Displayed at |
|---|---|---|
| `x-mark.png` | Solid TED red X, official TEDx x outline, 2x | 91x88 (full signature) |
| `x-mark-sm.png` | Same mark, 2x | unused since 2026-11-23 (reply signature has no X now); kept for older sent mail |
| `banner.png` | Campaign banner, 1200x240 (logo, tagline, headline, button, geometric bands) | 600x120 full, 480x96 reply |
| `icon-mail.png`, `icon-phone.png` | Small contact icons | 13x13 |
| `logo.png`, `icon-web.png` | Old signature logo and web icon, kept in case anything still links to them | n/a |

**Swapping the banner:** replace `banner.png` (keep 1200x240) and, if the target
changes, edit the `/sig/banner` redirect in `next.config.js`, both in one commit.
The signature links the banner to `https://tedxnewy.com.au/sig/banner`, so
signatures already sent follow the redirect. `banner.png` is served with
`Cache-Control: public, max-age=3600`; Gmail and Outlook still cache images, so
a swap can take up to about a day to show in mail already sent.

## Rules

All TEDxNewy marks follow the official TEDx guidelines: place on white, black, or
a darkened photo only; never recolour outside red / black / white; keep clear
space; never rebuild in another font. Full rules: the Logo Usage Guide in the
asset library.
