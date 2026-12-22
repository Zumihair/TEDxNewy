/** Shared bits for page metadata and structured data. */
export const SITE = "https://tedxnewy.com.au";

/** Trim to `max` characters at a word boundary, for meta descriptions. */
export function clip(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 2);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "")}...`;
}

export function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${SITE}${path}`;
}

/** A schema.org Place in Newcastle. `name` should match the venue shown on the page. */
export function newcastlePlace(name: string) {
  return {
    "@type": "Place",
    name,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Newcastle",
      addressRegion: "NSW",
      addressCountry: "AU",
    },
  };
}

/** Event structured data for the hand-built Salon recap pages. */
export function salonEventJsonLd(e: {
  name: string;
  path: string;
  startDate: string;
  endDate?: string;
  venue: string;
  description: string;
  image?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.name,
    url: absoluteUrl(e.path),
    startDate: e.startDate,
    ...(e.endDate ? { endDate: e.endDate } : {}),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: newcastlePlace(e.venue),
    description: e.description,
    ...(e.image ? { image: absoluteUrl(e.image) } : {}),
    organizer: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TEDxNewy", url: SITE },
  };
}
