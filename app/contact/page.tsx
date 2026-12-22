import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import ParticipateCard from "@/components/ParticipateCard";
import FormField from "@/components/FormField";
import SubmitLockForm from "@/components/SubmitLockForm";
import { ORG } from "@/lib/data";

export const metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact · TEDxNewy",
  description:
    "Get in touch with TEDxNewy. We're a 100% volunteer-run organisation in Newcastle, Australia.",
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
      <section className="mx-auto max-w-[820px] px-5 pb-20 pt-14 md:px-6 md:pb-24 md:pt-20">
        <SubmitLockForm action="/api/contact" method="post" className="space-y-5">
          {errored && (
            <div
              role="alert"
              className="rounded-[6px] bg-[#e62b1e]/10 px-5 py-4 text-[13.5px] font-medium text-[#e62b1e]"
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
            className="st-btn st-r w-full gap-2 sm:w-auto"
          >
            Send message
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </button>
        </SubmitLockForm>

        <div className="mt-10 rounded-[6px] bg-[#f1f1f1] p-6 text-[14px] leading-[1.6] text-[#222]">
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

      {/* Apply to participate — three CTAs */}
      <section className="bg-black text-white">
        <div className="mx-auto max-w-[1100px] px-5 py-20 md:px-6 md:py-24">
          <h2
            className="font-sans tracking-[-0.025em] text-white"
            style={{
              fontSize: "clamp(2rem, 4vw, 3rem)",
              lineHeight: 1.05,
              fontWeight: 500,
              fontVariationSettings: '"opsz" 144',
            }}
          >
            Apply to participate
          </h2>
          <ul className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            <li>
              <ParticipateCard
                href="/speak"
                title="Become a speaker"
                body="Have an idea, or know someone who does?"
                image="/images/stage-welcome.jpg"
              />
            </li>
            <li>
              <ParticipateCard
                href="/volunteer"
                title="Become a volunteer"
                body="Find out about current volunteering opportunities."
                image="/images/stage-dialogue.jpg"
              />
            </li>
            <li>
              <ParticipateCard
                href="/partner"
                title="Partner with us"
                body="Interested in partnering with TEDxNewy? Start the conversation."
                image="/images/stage-benjie.jpg"
              />
            </li>
          </ul>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-[#e62b1e] text-white">
        <div className="mx-auto max-w-[760px] px-5 py-20 text-center md:px-6 md:py-24">
          <h2
            className="mt-5 font-sans tracking-[-0.025em] text-white balance"
            style={{
              fontSize: "clamp(1.85rem, 3.6vw, 2.75rem)",
              lineHeight: 1.05,
              fontWeight: 500,
              fontVariationSettings: '"opsz" 144',
            }}
          >
            Subscribe to be first.
          </h2>
          <SubmitLockForm
            action="/api/subscribe"
            method="post"
            className="mx-auto mt-8 flex max-w-md flex-col items-stretch gap-3 sm:flex-row"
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
              className="h-12 w-full shrink-0 rounded-[6px] sm:flex-1 sm:shrink border border-white/25 bg-white px-5 text-[16px] text-black placeholder:text-[#666] focus:border-white focus:outline-none focus:ring-2 focus:ring-[#e62b1e]/40"
            />
            <button
              type="submit"
              className="h-12 shrink-0 whitespace-nowrap rounded-[6px] bg-black px-7 text-[16px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-black"
            >
              Subscribe
            </button>
          </SubmitLockForm>
        </div>
      </section>
    </>
  );
}
