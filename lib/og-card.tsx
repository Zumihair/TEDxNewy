import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/**
 * One social card for every `opengraph-image.tsx` on the site: the page's
 * photo, slightly darkened, with the white TEDxNewy (or Salon) logo centred.
 * No words on the image, because every platform prints the page's own title
 * and description beside it.
 *
 * Served as JPEG: a photo as a PNG runs past the size WhatsApp will preview.
 */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/jpeg";

export type OgCard = {
  /** Repo path (`/images/...`) or absolute URL. */
  image: string;
  /** Vertical position of the crop window: 0 top, 1 bottom. */
  crop?: number;
  logo?: "standard" | "salon";
};

/** Bright photos need more shade for the white logo than stage shots that are already dark. */
const DARKEN = { bright: 0.5, dark: 0.28 };
const DARK_BELOW = 60; // mean brightness, 0 to 255

const LOGOS = {
  standard: { file: "TEDxNewy-Standard-mono.png", width: 620 },
  salon: { file: "TEDxNewy-Salon-mono.png", width: 800 },
} as const;

/** The 1200x630 window, or null if the photo cannot be read. */
async function loadPhoto(src: string, crop: number): Promise<Buffer | null> {
  try {
    let input: Buffer;
    if (/^https?:\/\//.test(src)) {
      const res = await fetch(src);
      if (!res.ok) return null;
      input = Buffer.from(await res.arrayBuffer());
    } else {
      input = await readFile(path.join(process.cwd(), "public", src.replace(/^\//, "")));
    }
    const { data, info } = await sharp(input)
      .rotate()
      .resize(OG_SIZE.width, OG_SIZE.height, { fit: "outside" })
      .toBuffer({ resolveWithObject: true });
    return await sharp(data)
      .extract({
        left: Math.round((info.width - OG_SIZE.width) / 2),
        top: Math.round((info.height - OG_SIZE.height) * Math.min(1, Math.max(0, crop))),
        ...OG_SIZE,
      })
      .toBuffer();
  } catch {
    return null;
  }
}

export async function renderOgCard({ image, crop = 0.3, logo = "standard" }: OgCard): Promise<Response> {
  const { file, width } = LOGOS[logo];
  const [photo, mark] = await Promise.all([
    loadPhoto(image, crop),
    readFile(path.join(process.cwd(), "public", "brand", "lockups", file)).then((b) =>
      sharp(b).resize({ width }).png().toBuffer(),
    ),
  ]);

  // A missing photo still gives a proper card: the logo on black.
  const base = photo
    ? sharp(photo)
    : sharp({ create: { ...OG_SIZE, channels: 3, background: "#000000" } });
  const mean = photo ? (await sharp(photo).greyscale().stats()).channels[0].mean : 0;
  const alpha = mean < DARK_BELOW ? DARKEN.dark : DARKEN.bright;
  const shade = await sharp({
    create: { ...OG_SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha } },
  })
    .png()
    .toBuffer();

  const out = await base
    .composite([{ input: shade }, { input: mark, gravity: "centre" }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(out), {
    headers: { "Content-Type": OG_CONTENT_TYPE },
  });
}
