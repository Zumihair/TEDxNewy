import { redirect } from "next/navigation";
import PhotoFill from "@/components/PhotoFill";
import ParticipateHero from "@/components/ParticipateHero";
import { Button } from "@/components/ds";
import { PARTICIPATE_PHOTOS } from "@/lib/participate-photos";
import { getVolunteerRoles } from "@/lib/volunteer-roles";
import RolesBoard, { GhostX } from "./RolesBoard";
import { ApplyButton, ApplyProvider } from "./ApplyModal";
import { Hl, display } from "./shared";

export const metadata = {
  alternates: { canonical: "/volunteer" },
  title: "Volunteer with us · TEDxNewy",
  description:
    "TEDxNewy is run entirely by volunteers. No experience needed, just reliability, curiosity and a little time. Tell us you're in and we'll find the right fit.",
};

const STEPS = [
  { title: "Apply", body: "Send us your interest for a role above." },
  {
    title: "Have a chat",
    body: "Someone from the team will be in touch to talk about what you'd enjoy and how much time you have.",
  },
  {
    title: "Join the team",
    body: "You're in, behind the scenes of every event you help make happen.",
    last: true,
  },
];

export default async function VolunteerPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const [roles, { role }] = await Promise.all([getVolunteerRoles(), searchParams]);
  // Older ?role= links: a posted role has its own page now.
  if (role && roles.some((r) => r.slug === role && !r.general)) redirect(`/volunteer/roles/${role}`);
  return (
    <ApplyProvider roles={roles}>
      <ParticipateHero
        title={<>Big ideas need a <Hl>team</Hl>.</>}
        image={PARTICIPATE_PHOTOS.volunteer.src}
        imageAlt={PARTICIPATE_PHOTOS.volunteer.alt}
        position={PARTICIPATE_PHOTOS.volunteer.position}
        intro={
          <>
            TEDxNewy is run entirely by volunteers. You don&rsquo;t need
            experience, just reliability, curiosity and a little time. Tell us
            you&rsquo;re in and we&rsquo;ll find the right fit.
          </>
        }
        meta={
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button href="#roles" variant="accent" size="lg">
                See open roles
              </Button>
              <ApplyButton roles={roles} variant="secondary" onDark>
                Apply now
              </ApplyButton>
            </div>
            <ul className="flex flex-wrap gap-2">
              {["No experience needed", "Year-round and event-day roles"].map((c) => (
                <li key={c} className="inline-flex min-h-9 items-center rounded-[6px] bg-[#1c1c1c] px-4 text-[14px] text-white">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        }
      />

      {/* OPEN ROLES: driven by lib/volunteer-roles.ts */}
      <section id="roles" className="scroll-mt-24 bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-9 px-5 py-20 md:px-12 md:py-28">
          <div className="flex flex-col gap-4">
            <h2
              className="font-sans font-medium text-black"
              style={{ ...display, fontSize: "clamp(2.75rem, 6vw, 5.5rem)", lineHeight: 0.92, letterSpacing: "-0.04em" }}
            >
              Open roles
            </h2>
            <p className="max-w-[560px] text-[17px] leading-[1.6] text-[#222]">
              We&rsquo;re building the 2027 team. Pick a role below, or if
              nothing fits yet, apply as a Generalist and we&rsquo;ll find
              the right fit together.
            </p>
          </div>
          <RolesBoard roles={roles} />
        </div>
      </section>

      {/* HOW IT WORKS: black, a three-step path */}
      <section className="relative overflow-hidden bg-black text-white">
        <GhostX className="pointer-events-none absolute -bottom-44 -left-36 h-[620px] w-[620px] text-white opacity-[0.06]" />
        <div className="relative mx-auto flex max-w-[1240px] flex-col gap-12 px-5 py-20 md:px-12 md:py-28">
          <h2
            className="isolate font-sans font-medium"
            style={{ ...display, fontSize: "clamp(2.75rem, 6vw, 5.75rem)", lineHeight: 0.9, letterSpacing: "-0.045em" }}
          >
            From hello to the <Hl>team</Hl> in three steps.
          </h2>
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <div className="flex flex-col gap-8">
              <div className="relative aspect-square overflow-hidden rounded-[6px]">
                <PhotoFill
                  src="/images/participate/volunteer-steps.webp"
                  alt="A TEDxNewy volunteer greeting guests at Signal, October 2026"
                  sizes="(max-width: 1024px) 90vw, 40vw"
                  hoverZoom={false}
                  objectPosition="center 25%"
                />
              </div>
            </div>
          <div className="flex flex-col gap-12">
          <ol className="relative flex flex-col">
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="relative grid grid-cols-[64px_30px_minmax(0,1fr)] gap-x-3 pb-14 last:pb-0 md:grid-cols-[96px_34px_minmax(0,1fr)] md:gap-x-[18px]"
              >
                {/* The path runs dot to dot, so it starts at the first dot and stops at the last. */}
                {i > 0 && (
                  <span aria-hidden className="absolute left-[90px] top-0 h-[28px] w-[2px] bg-[#e62b1e]/35 md:left-[130px] md:h-[32px]" />
                )}
                {!s.last && (
                  <span aria-hidden className="absolute bottom-0 left-[90px] top-[28px] w-[2px] bg-[#e62b1e]/35 md:left-[130px] md:top-[32px]" />
                )}
                <span
                  aria-hidden
                  className="font-sans text-[56px] font-semibold leading-[0.8] tracking-[-0.05em] text-transparent md:text-[84px]"
                  style={{ WebkitTextStroke: "1.5px #e62b1e" }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  aria-hidden
                  className={
                    "ml-[5px] mt-[18px] h-5 w-5 rounded-full border-2 md:ml-[7px] md:mt-[22px] " +
                    (s.last
                      ? "border-[#e62b1e] bg-[#e62b1e]"
                      : "border-[#e62b1e] bg-black")
                  }
                />
                <div className="flex flex-col gap-3 pt-2">
                  <h3
                    className="font-sans text-[30px] font-medium leading-none tracking-[-0.03em] md:text-[38px]"
                    style={display}
                  >
                    {s.title}
                  </h3>
                  <p className="max-w-[40ch] text-[16px] leading-[1.6] text-white/85">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button href="#roles" variant="accent" size="lg">
                  See open roles
                </Button>
                <ApplyButton roles={roles} variant="secondary" onDark>
                  Apply now
                </ApplyButton>
              </div>
          </div>
          </div>
        </div>
      </section>
    </ApplyProvider>
  );
}
