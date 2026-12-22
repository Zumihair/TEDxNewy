import { redirect } from "next/navigation";
import PhotoFill from "@/components/PhotoFill";
import ParticipateHero from "@/components/ParticipateHero";
import { Button } from "@/components/ds";
import { PARTICIPATE_PHOTOS } from "@/lib/participate-photos";
import { getVolunteerRoles } from "@/lib/volunteer-roles";
import RolesBoard from "./RolesBoard";
import { ApplyButton, ApplyProvider } from "./ApplyModal";
import { Hl } from "./shared";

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
      <section id="roles" className="st-wrap scroll-mt-24 pt-16 md:pt-20">
        <h2 className="st-big">Open roles</h2>
        <p className="mb-8 mt-4 text-[16px] leading-[1.6] text-[#222]">
          We&rsquo;re building the 2027 team. Pick a role below, or if
          nothing fits yet, apply as a Generalist and we&rsquo;ll find
          the right fit together.
        </p>
        <RolesBoard roles={roles} />
      </section>

      {/* HOW IT WORKS: photo tile beside three step tiles */}
      <section className="st-wrap py-16 md:py-20">
        <h2 className="st-big mb-8">From hello to the team in three steps.</h2>
        <div className="st-join">
          <div className="st-t st-ph bg-[#f1f1f1]">
            <PhotoFill
              src="/images/participate/volunteer-steps.webp"
              alt="A TEDxNewy volunteer greeting guests at Signal, October 2026"
              sizes="(max-width: 700px) 100vw, 58vw"
              hoverZoom={false}
              objectPosition="center 25%"
            />
          </div>
          <ol className="st-ways list-none">
            {STEPS.map((s, i) => (
              <li key={s.title} className={"st-t st-way " + ["st-g", "st-k", "st-r"][i]}>
                <span aria-hidden className="mb-3 font-sans text-[44px] font-bold leading-none">
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
                <p className="text-[16px] leading-[1.6]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button href="#roles" variant="accent" size="lg">
            See open roles
          </Button>
          <ApplyButton roles={roles} variant="secondary">
            Apply now
          </ApplyButton>
        </div>
      </section>
    </ApplyProvider>
  );
}
