import PageHero from "@/components/PageHero";

/**
 * Hero for the Participate pages (/speak, /partner, /volunteer): the shared
 * black title tile beside a clean photo tile.
 */
export default function ParticipateHero({
  title,
  intro,
  body,
  meta,
  image,
  imageAlt,
  position = "center",
  priority = true,
}: {
  /** Pass `<Hl>` around one word, e.g. `Nominate a <Hl>speaker</Hl>.` */
  title: React.ReactNode;
  intro?: React.ReactNode;
  body?: React.ReactNode;
  meta?: React.ReactNode;
  image: string;
  imageAlt: string;
  /** Where the crop sits on the photo (CSS object-position). */
  position?: string;
  /** Kept for backwards compatibility; the tile now sets its own shape. */
  portrait?: boolean;
  priority?: boolean;
}) {
  return (
    <PageHero
      titleTop={title}
      intro={intro}
      body={body}
      meta={meta}
      image={image}
      imageAlt={imageAlt}
      imagePosition={position}
      priority={priority}
    />
  );
}
