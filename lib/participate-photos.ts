/**
 * THE photos for the three participate pages (/volunteer, /partner, /speak).
 * One place, so a photo can never differ between where it is shown:
 *   - the page hero            (app/volunteer, app/partner, app/speak)
 *   - the homepage cards       (app/page.tsx, "Make 2027 with us")
 *   - the header Participate menu (lib/nav-fallback.ts)
 * To change one, edit it HERE and nowhere else. `position` is the on-page
 * object-position for the hero.
 */
export const PARTICIPATE_PHOTOS = {
  volunteer: {
    src: "/images/participate/volunteer-hero.webp",
    alt: "The TEDxNewy volunteer team on the Signal stage, October 2026",
    position: "center 60%",
  },
  partner: {
    src: "/images/participate/partners-hero.webp",
    alt: "TEDxNewy tote bags at Signal, October 2026",
    position: "center 30%",
  },
  speak: {
    src: "/images/participate/speak-hero.webp",
    alt: "A TEDxNewy host on stage at Signal, October 2026",
    position: "center 30%",
  },
} as const;
