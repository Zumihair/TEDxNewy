import PageHero from "@/components/PageHero";
import GetInvolved from "@/components/GetInvolved";
import GoArrow from "@/components/home/GoArrow";
import FormField from "@/components/FormField";
import SubmitLockForm from "@/components/SubmitLockForm";
import { ORG } from "@/lib/data";

export const metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact the TEDx team in Newcastle, NSW · TEDxNewy",
  description:
    "Get in touch with TEDxNewy, the volunteer run TEDx organisation in Newcastle, NSW, about events, speaking, volunteering or partnerships.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const errored = status === "error";

  return (
    <>
      <PageHero
        titleTop="We'd love to hear from you."
        intro={
          <>
            Have a question, idea, or want to work with us? Drop us a line.
            We&rsquo;re a 100% volunteer-run organisation, so it may take us
            a small amount of time to respond, but we get to every message.
          </>
        }
      />

      {/* Contact form */}
      <section className="st-wrap grid items-start gap-8 pt-8 md:pt-16 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-16">
        <SubmitLockForm action="/api/contact" method="post" className="space-y-5">
          {errored && (
            <div
              role="alert"
              className="rounded-[6px] bg-[#e62b1e]/10 px-5 py-4 text-[16px] font-medium text-[#e62b1e]"
            >
              Something went wrong and your message was not sent. Please try
              again, or email us directly at{" "}
              <a
                href={`mailto:${ORG.email}`}
                className="underline underline-offset-2 hover:text-[#e62b1e]"
              >
                {ORG.email}
              </a>
              .
            </div>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="First name" name="firstName" required />
            <FormField label="Last name" name="lastName" />
          </div>
          <FormField label="Email" name="email" type="email" required />
          <FormField label="Mobile" name="phone" type="tel" hint="Optional" />
          <FormField
            label="Your message"
            name="message"
            textarea
            rows={6}
            required
            placeholder="What's on your mind?"
          />
          <button
            type="submit"
            className="st-btn st-r w-full sm:w-auto"
          >
            Send message
            <GoArrow />
          </button>
        </SubmitLockForm>

        <div className="st-t st-g p-6 text-[16px] leading-[1.6] text-[#222] md:p-8">
          <strong className="text-[#000000]">Heads-up:</strong> we&rsquo;re a
          100% volunteer-run organisation, so it may take us a small amount of time to
          respond to your enquiry. Press and partnership enquiries can also
          email{" "}
          <a
            href={`mailto:${ORG.email}`}
            className="text-[#e62b1e] underline-offset-4 hover:underline"
          >
            {ORG.email}
          </a>{" "}
          directly.
        </div>
      </section>

      {/* Get involved: the shared three ways in. */}
      <GetInvolved />

      {/* Newsletter */}
      <section className="st-wrap pb-20 max-[700px]:pb-10">
        <div className="st-t st-r px-6 py-10 md:px-10 md:py-14">
          <h2 className="text-[32px] text-white md:text-[44px]">Subscribe to be first.</h2>
          <SubmitLockForm
            action="/api/subscribe"
            method="post"
            className="mt-6 flex max-w-[560px] flex-col items-stretch gap-2 sm:flex-row"
          >
            <input type="hidden" name="source" value="contact" />
            <label htmlFor="contact-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="contact-newsletter-email"
              type="email"
              name="email"
              required
              placeholder="your@email.com"
              className="st-input w-full min-w-0 shrink-0 text-black sm:flex-1 sm:shrink"
            />
            <button type="submit" className="st-btn st-k min-h-[54px] shrink-0">
              Subscribe
            </button>
          </SubmitLockForm>
        </div>
      </section>
    </>
  );
}
