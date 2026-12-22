import Link from "next/link";
import GoArrow from "@/components/home/GoArrow";
import PageHero from "@/components/PageHero";
import PhotoFill from "@/components/PhotoFill";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import PartnerTiers from "@/components/PartnerTiers";

export const metadata = {
  alternates: { canonical: "/sponsors" },
  title: "Partners backing TEDx events in Newcastle · TEDxNewy",
  description:
    "See the Hunter businesses and organisations that partner with TEDxNewy and help put local speakers and TEDx talks on stage in Newcastle.",
};

/**
 * Renders the same fixed partner list and lockup as /signal and the
 * /signal/links Partners modal (lib/signal-links-partners.ts via
 * PartnerTiers), so every place shows one set of partners at one set of
 * proportions. Changed 2026-10-13 from the CMS-driven `getSponsors()` rows;
 * keep `cms_sponsors` in sync with supabase/migrations/20261013_sponsors_refresh.sql.
 */
export default function SponsorsPage() {
  return (
    <>
      <BreadcrumbJsonLd name="Partners" path="/sponsors" />
      <PageHero
        titleTop="Made possible"
        titleBottom="by the Hunter."
        accent="red"
        intro={
          <>
            TEDxNewy is volunteer-run and not-for-profit. Every partner dollar
            goes back into the room: the curious, ambitious Novocastrians who
            gather around each event.
          </>
        }
      />

      {/* Partner list: primary pair, divider, supporting four (PartnerTiers). */}
      <section className="st-wrap py-12 md:py-20">
        <h2 className="mb-8 text-[26px] md:mb-12 md:text-[40px]">
          This year has been made possible thanks to
        </h2>
        <PartnerTiers variant="light" scale={2} />
      </section>

      {/* Partner with us: photo and text as one card. */}
      <section className="st-wrap pb-16 max-[700px]:pb-8">
        <div className="grid overflow-hidden rounded-[6px] bg-black text-white md:grid-cols-2">
          <div className="relative min-h-[230px] md:order-2 md:min-h-[480px]">
            <PhotoFill
              src="/images/participate/partners.webp"
              alt="TEDxNewy organisers and partners at Reframe, 2025"
              sizes="(max-width: 768px) 100vw, 50vw"
              hoverZoom={false}
            />
          </div>
          <div className="flex flex-col justify-end px-5 py-8 md:px-10 md:py-12">
            <h2 className="text-[32px] text-white md:text-[48px]">
              Back the next thinking from the Hunter.
            </h2>
            <p className="mt-4 max-w-[36em] text-[16px] leading-[1.6] text-white/85 md:text-[18px]">
              Our 2026 season ran four events with a curious in-person
              audience across Newcastle and a YouTube reach on the global TEDx
              network. Every dollar goes back into the room and the people in
              it.
            </p>
            <Link href="/partner" className="st-btn st-r mt-7 md:self-start">
              Talk to us about 2027
              <GoArrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
