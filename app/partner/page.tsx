import { PARTICIPATE_PHOTOS } from "@/lib/participate-photos";
import ParticipateHero from "@/components/ParticipateHero";
import FormField from "@/components/FormField";
import SubmitLockForm from "@/components/SubmitLockForm";
import GoArrow from "@/components/home/GoArrow";
import { Hl } from "@/app/volunteer/shared";

export const metadata = {
  alternates: { canonical: "/partner" },
  title: "Partner or sponsor a TEDx event in Newcastle · TEDxNewy",
  description:
    "Partner with TEDxNewy and support TEDx talks in Newcastle, NSW. Tell us about your organisation and start a conversation about our 2027 series.",
};

export default async function PartnerPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const errored = status === "error";

  return (
    <>
      <ParticipateHero
        title={<>Partner with <Hl>us</Hl>.</>}
        image={PARTICIPATE_PHOTOS.partner.src}
        imageAlt={PARTICIPATE_PHOTOS.partner.alt}
        position={PARTICIPATE_PHOTOS.partner.position}
        intro={
          <>
            TEDxNewy is volunteer-run and not-for-profit, so every partner
            dollar goes back into the room. We&rsquo;re now talking to
            partners about our 2027 series. Tell us about your team and
            we&rsquo;ll be in touch.
          </>
        }
      />

      {/* Form */}
      <section className="st-wrap grid items-start gap-6 py-10 md:py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <h2 className="st-big isolate text-black">
              Start the <Hl>conversation</Hl>.
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-[#222] md:text-[17px]">
            A few minutes, and we&rsquo;ll be in touch to talk about our 2027
            series.
            </p>
          </div>

          <SubmitLockForm
            action="/api/partner"
            method="post"
            className="grid gap-5 md:grid-cols-2"
          >
            {errored && (
              <div
                role="alert"
                className="md:col-span-2 rounded-[6px] bg-[#e62b1e]/10 px-5 py-4 text-[16px] font-medium text-[#e62b1e]"
              >
                Something went wrong and your enquiry was not sent. Please try
                again, or email us directly at{" "}
                <a
                  href="mailto:hello@tedxnewy.com.au"
                  className="underline underline-offset-2 hover:text-[#e62b1e]"
                >
                  hello@tedxnewy.com.au
                </a>
                .
              </div>
            )}
            <div className="md:col-span-2">
              <FormField
                label="Organisation"
                name="organisation"
                required
                placeholder="Company, foundation, or community group"
              />
            </div>
            <FormField label="Your name" name="contactName" required />
            <FormField
              label="Your role"
              name="role"
              hint="Optional"
              placeholder="e.g. Marketing Lead, Founder"
            />
            <FormField label="Email" name="email" type="email" required />
            <FormField label="Phone" name="phone" type="tel" hint="Optional" />
            <div className="md:col-span-2">
              <FormField
                label="A short note"
                name="message"
                textarea
                required
                rows={5}
                placeholder="What draws you to TEDxNewy? Any goals, audiences, or themes you'd like the partnership to lean into."
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="st-btn st-r w-full sm:w-auto"
              >
                Send enquiry
                <GoArrow />
              </button>
            </div>
          </SubmitLockForm>
      </section>
    </>
  );
}
