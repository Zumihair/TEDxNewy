import PageHero from "@/components/PageHero";
import { ORG } from "@/lib/data";

export const metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms and conditions for our site and events · TEDxNewy",
  description:
    "The terms that apply when you use the TEDxNewy website or take part in a TEDxNewy event in Newcastle, NSW. Please read them before you join us.",
};

const LAST_UPDATED = "18 October 2026";

export default function TermsPage() {
  return (
    <>
      <PageHero
        titleTop="Terms and Conditions"
        intro={
          <>
            By using this site or attending a TEDxNewy event, you agree to the
            terms below. They&rsquo;re short, common-sense, and exist to
            protect the volunteers running the show as much as our audience.
            <span className="mt-4 block text-[14px]">
              Last updated: {LAST_UPDATED}
            </span>
          </>
        }
      />

      <section className="mx-auto max-w-[680px] px-5 pb-24 pt-14 md:px-6 md:pb-32 md:pt-20">
        <div className="space-y-10 text-[16.5px] leading-[1.7] text-[#2a2521] md:text-[17.5px]">
          <div>
            <h2 className="font-sans text-[20px] font-medium text-[#000000]">
              Who runs this site
            </h2>
            <p className="mt-3">
              The TEDxNewy website is operated by{" "}
              <strong>{ORG.legalName}</strong> (ACN {ORG.acn}), a
              not-for-profit volunteer-run organisation in Newcastle, Australia.
              {" "}{ORG.licence}
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[20px] font-medium text-[#000000]">
              Use of the site
            </h2>
            <p className="mt-3">
              You can browse, share links, and submit forms freely. We ask that
              you don&rsquo;t scrape, crawl, or reuse our content
              programmatically without checking with us first. Ask us at
              <a
                href={`mailto:${ORG.email}`}
                className="ml-1 text-[#b91404] underline-offset-4 hover:underline"
              >
                {ORG.email}
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[20px] font-medium text-[#000000]">
              Talk videos
            </h2>
            <p className="mt-3">
              Talks delivered at TEDxNewy events are recorded and published
              under the TED licence on YouTube. Speakers retain authorship of
              their talks; we and TED hold a non-exclusive licence to publish
              and share them.
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[20px] font-medium text-[#000000]">
              Event attendance
            </h2>
            <p className="mt-3">
              By attending a TEDxNewy event you agree to our{" "}
              <a href="/code-of-conduct" className="text-[#b91404] underline-offset-4 hover:underline">
                Code of Conduct
              </a>
              . Tickets are non-transferable without prior arrangement.
              We reserve the right to refuse entry or remove anyone in breach
              of the Code without refund. If a Salon or main-stage event is
              cancelled or postponed, we&rsquo;ll honour ticket holders for the
              rescheduled date or refund, and we&rsquo;ll let you know which.
            </p>
            <p className="mt-3">
              By attending, you acknowledge that our events are dynamic and
              may change in how they are delivered, so that they best meet the
              needs of the organisation and the audience. An event can change
              shape between ticket purchase and event day, including its
              program, speakers, running order, format and venue. We
              don&rsquo;t accept liability or fault where an event needs to
              pivot because of circumstances outside our control.
            </p>
            <p className="mt-3">
              We work with local speakers, partners and venues to bring you
              the best events we can, and we do it as a volunteer team.
              Thanks for your understanding when plans move.
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[20px] font-medium text-[#000000]">
              Photography &amp; recording
            </h2>
            <p className="mt-3">
              We professionally record talks for YouTube and shoot photography
              throughout events. By attending, you consent to incidental
              capture in audience shots. Opt-out details are on our{" "}
              <a href="/code-of-conduct" className="text-[#b91404] underline-offset-4 hover:underline">
                Code of Conduct
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[20px] font-medium text-[#000000]">
              Liability
            </h2>
            <p className="mt-3">
              We do our best to keep this site accurate and our events safely
              run, but we make no warranties beyond what Australian Consumer
              Law guarantees. To the extent permitted by law, our liability is
              limited to the price of any ticket purchased.
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[20px] font-medium text-[#000000]">
              Changes
            </h2>
            <p className="mt-3">
              We may update these terms. The current version will always live
              at this URL. Material changes will be highlighted in our newsletter.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
