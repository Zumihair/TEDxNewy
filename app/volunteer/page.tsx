import { redirect } from "next/navigation";
import ParticipateHero from "@/components/ParticipateHero";
import { PARTICIPATE_PHOTOS } from "@/lib/participate-photos";
import { getVolunteerRoles } from "@/lib/volunteer-roles";
import RolesBoard from "./RolesBoard";
import { ApplyButton, ApplyProvider } from "./ApplyModal";
import { Hl } from "./shared";

export const metadata = {
  alternates: { canonical: "/volunteer" },
  title: "Volunteer at TEDx events in Newcastle, NSW · TEDxNewy",
  description:
    "TEDxNewy is run entirely by volunteers. See open roles for our Newcastle TEDx events, or tell us you're keen and we'll find the right fit.",
};

const STEPS = [
  { title: "Apply", body: "Send us your interest for a role below." },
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
          <div className="flex">
            <ApplyButton roles={roles} variant="accent" onDark>
              Apply now
            </ApplyButton>
          </div>
        }
      />

      {/* HOW IT WORKS: three compact step tiles, straight after the hero. */}
      <section className="st-wrap pt-10 md:pt-20">
        <h2 className="st-big mb-8 max-[700px]:mb-5">From hello to the team in three steps.</h2>
        <ol className="grid list-none gap-2 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className={"st-t flex gap-4 p-5 md:flex-col md:p-7 " + ["st-g", "st-k", "st-r"][i]}>
              <span aria-hidden className="w-6 shrink-0 font-sans text-[32px] font-bold leading-none md:text-[44px]">
                {i + 1}
              </span>
              <div>
                <h3 className={"text-[22px] md:text-[28px] " + (i ? "text-white" : "text-black")}>{s.title}</h3>
                <p className="mt-1.5 text-[16px] leading-[1.5]">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* OPEN ROLES: driven by lib/volunteer-roles.ts */}
      <section id="roles" className="st-wrap scroll-mt-24 py-10 md:py-20">
        <h2 className="st-big">Open roles</h2>
        <p className="mb-8 mt-4 text-[16px] leading-[1.6] text-[#222] max-[700px]:mb-5">
          We&rsquo;re building the 2027 team, with year-round and event-day
          roles. Pick a role below, or if nothing fits yet, apply as a
          Generalist.
        </p>
        <RolesBoard roles={roles} />
      </section>
    </ApplyProvider>
  );
}
