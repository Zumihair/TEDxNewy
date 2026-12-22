import { User } from "lucide-react";
import "./team-portrait.css";

/**
 * Cut-out headshots (background removed, same head size and eye line), keyed
 * by member slug. `source` is the CMS photo each was made with: if an admin
 * uploads a new photo the URL changes and the new CMS photo shows instead.
 */
const UPLOADS =
  "https://gurlrjlesdbiqxhavwil.supabase.co/storage/v1/object/public/cms-uploads/team/";

const CUTOUTS: Record<string, string> = {
  "jake-hoppe": "/images/team/jake-hoppe.webp",
  "will-berry": `${UPLOADS}will-berry-1792319092407.png`,
  "dan-latter": "/images/team/dan-latter.webp",
  "theo-kapodistrias": "/images/team/theo-kapodistrias.webp",
  "chloe-evans": "/images/team/chloe-evans.webp",
  "sammy-bugata": `${UPLOADS}hannah-berry-1788702171282.jpg`,
  "craig-smith": "/images/team/craig-smith.webp",
  "magdalena-hoeller": "/images/team/magdalena-hoeller.webp",
  "drew-fletcher": `${UPLOADS}drew-fletcher-1788702351625.png`,
  "steve-preedy": "/images/team/steve-preedy.webp",
};

export default function TeamPortrait({
  slug,
  name,
  imageUrl,
}: {
  slug: string;
  name: string;
  imageUrl: string | null;
}) {
  const cutout = imageUrl && CUTOUTS[slug] === imageUrl;

  return (
    <div className="tm-portrait">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="tm-x" src="/brand/lockups/TEDxNewy-X-red.svg" alt="" aria-hidden />
      {cutout ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="tm-cutout" src={`/images/team-2027/${slug}.webp`} alt={name} loading="lazy" />
      ) : imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="tm-photo" src={imageUrl} alt={name} loading="lazy" />
      ) : (
        <User className="tm-empty" strokeWidth={1.5} aria-label={name} />
      )}
    </div>
  );
}
