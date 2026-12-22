/**
 * Picks the sharpest YouTube thumbnail that really exists for each talk, and
 * measures its letterbox so it can sit in a 16:9 tile without cutting words.
 *
 * maxresdefault (1280x720) is used when YouTube has it. When it doesn't, it
 * answers 404 with a grey placeholder, so we drop to sddefault (640x480). That
 * frame carries black bars: true 16:9 uploads have 60px top and bottom, which
 * are cropped exactly. Some older uploads are taller than 16:9 with words near
 * the edges; their bars are thinner, so only the real bars are cropped and the
 * whole picture is shown with black at the sides.
 */
import { unstable_cache } from "next/cache";
import sharp from "sharp";

/** `inset` is the fraction of the image height that is black bar, top and bottom each. */
export type TalkThumbSource = { src: string; inset: number };

const url = (id: string, name: string) =>
  `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${name}.jpg`;

async function barFraction(image: ArrayBuffer): Promise<number> {
  const { data, info } = await sharp(Buffer.from(image))
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  // The widest letterbox a 16:9 picture leaves inside a 4:3 frame.
  const max = height / 8;
  const black = (y: number) => {
    let sum = 0;
    for (let x = 0; x < width; x++) sum += data[(y * width + x) * channels];
    return sum / width < 6;
  };
  let top = 0;
  while (top < max && black(top)) top++;
  let bottom = 0;
  while (bottom < max && black(height - 1 - bottom)) bottom++;
  return Math.min(top, bottom) / height;
}

async function resolve(id: string): Promise<TalkThumbSource> {
  const max = await fetch(url(id, "maxresdefault"), { method: "HEAD", cache: "no-store" });
  if (max.ok) return { src: url(id, "maxresdefault"), inset: 0 };
  if (max.status !== 404) throw new Error(`thumbnail ${id}: ${max.status}`);
  for (const name of ["sddefault", "hqdefault"]) {
    const res = await fetch(url(id, name), { cache: "no-store" });
    if (res.ok) return { src: url(id, name), inset: await barFraction(await res.arrayBuffer()) };
  }
  throw new Error(`thumbnail ${id}: none found`);
}

// Kept for a day. A failure throws, so it is retried rather than cached.
const cached = unstable_cache(resolve, ["talk-thumb-v1"], { revalidate: 86400 });

export async function getTalkThumbs(ids: string[]): Promise<Record<string, TalkThumbSource>> {
  const entries = await Promise.all(
    ids.map(async (id) => {
      try {
        return [id, await cached(id)] as const;
      } catch (err) {
        console.error("[talk-thumbs]", err);
        // hqdefault always exists; 45px of 360 is its 16:9 letterbox.
        return [id, { src: url(id, "hqdefault"), inset: 0.125 }] as const;
      }
    }),
  );
  return Object.fromEntries(entries);
}
