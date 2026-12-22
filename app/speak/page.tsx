import { PARTICIPATE_PHOTOS } from "@/lib/participate-photos";
import ParticipateHero from "@/components/ParticipateHero";
import FormField from "@/components/FormField";
import SubmitLockForm from "@/components/SubmitLockForm";
import GoArrow from "@/components/home/GoArrow";
import { Hl } from "@/app/volunteer/shared";

export const metadata = {
  alternates: { canonical: "/speak" },
  title: "Nominate a TEDx speaker from Newcastle · TEDxNewy",
  description:
    "Know someone in Newcastle or the Hunter with an idea worth spreading? Nominate a speaker for an upcoming TEDxNewy event. Open year round.",
};

export default async function NominatePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const errored = status === "error";

  return (
    <>
      <ParticipateHero
        title={<>Nominate a <Hl>speaker</Hl>.</>}
        image={PARTICIPATE_PHOTOS.speak.src}
        imageAlt={PARTICIPATE_PHOTOS.speak.alt}
        position={PARTICIPATE_PHOTOS.speak.position}
        intro={
          <>
            Know someone in Newcastle with an idea worth sharing? Tell us about
            them. We read every nomination, and if the idea fits an upcoming
            event, we&rsquo;ll be in touch.
          </>
        }
      />

      {/* Form */}
      <section className="st-wrap grid items-start gap-6 py-10 md:py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <div>
            <h2 className="st-big isolate text-black">
              Tell us about <Hl>them</Hl>.
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-[#222] md:text-[17px]">
            A few minutes, that&rsquo;s all. We&rsquo;ll handle the rest.
            </p>
          </div>

          <SubmitLockForm
            action="/api/speak"
            method="post"
            className="grid gap-5 md:grid-cols-2"
          >
            {errored && (
              <div
                role="alert"
                className="md:col-span-2 rounded-[6px] bg-[#e62b1e]/10 px-5 py-4 text-[16px] font-medium text-[#e62b1e]"
              >
                Something went wrong and your nomination was not sent. Please
                try again, or email us directly at{" "}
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
                label="Your name"
                name="nominatorName"
                required
                hint="So we can follow up"
              />
            </div>
            <FormField
              label="Your email"
              name="nominatorEmail"
              type="email"
              required
            />
            <FormField
              label="Your relationship to them"
              name="relationship"
              select
              options={[
                "Colleague",
                "Neighbour or friend",
                "I'm nominating myself",
                "Student or mentee",
                "Other",
              ]}
            />
            <FormField label="Their name" name="nomineeName" required />
            <FormField
              label="What they do"
              name="nomineeTitle"
              required
              placeholder="Role, field, or how you'd describe them"
            />
            <div className="md:col-span-2">
              <FormField
                label="Where they're from"
                name="nomineeLocation"
                hint="Optional"
                placeholder="Suburb or town, e.g. Newcastle, Lambton, the Hunter"
              />
            </div>
            <div className="md:col-span-2">
              <FormField
                label="Their idea"
                name="idea"
                textarea
                required
                rows={5}
                hint="Up to 250 words"
                placeholder="What's the one idea this person would take to the stage? What makes it surprising, urgent, or overdue?"
              />
            </div>
            <div className="md:col-span-2">
              <FormField
                label="A link to their work (optional)"
                name="link"
                type="url"
                placeholder="Website, article, talk, LinkedIn…"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="st-btn st-r w-full sm:w-auto"
              >
                Submit nomination
                <GoArrow />
              </button>
            </div>
          </SubmitLockForm>
      </section>
    </>
  );
}
