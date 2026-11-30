import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import MeetEmbed from "./MeetEmbed";

// Private booking page, shared by Will only. Never indexed, never linked from
// the site, left out of sitemap.ts. Indexing is blocked three ways: this meta
// tag, an X-Robots-Tag header (next.config.js) and the absence of any link.
// The brand tag (metadata[brand]=tedx) is fixed by this page, see MeetEmbed.
export const metadata: Metadata = {
  title: "Book a time · TEDxNewy",
  description: "Book a time to meet with Will from TEDxNewy.",
  robots: { index: false, follow: false, nocache: true },
  alternates: undefined,
};

export default function MeetPage() {
  return (
    <>
      <PageHero
        titleTop="Book a time with Will."
        intro="Pick a time that suits you. Your confirmation arrives by email straight away."
      />
      <section className="bg-white pb-20 md:pb-28">
        <div className="mx-auto max-w-[1100px] px-5 md:px-6">
          <MeetEmbed />
        </div>
      </section>
    </>
  );
}
