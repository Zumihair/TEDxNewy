import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ds";
import { getVolunteerRole } from "@/lib/volunteer-roles";
import { VolunteerForm } from "../../shared";

// One posted volunteer role with its own application form. Only open roles
// render; a draft, closed or unknown slug is a 404. Listed in Nav's heroIsDark.

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const role = await getVolunteerRole((await params).slug);
  if (!role) return { title: "Volunteer with us · TEDxNewy" };
  return {
    title: `${role.title} · Volunteer with us · TEDxNewy`,
    description: role.summary,
    alternates: { canonical: `/volunteer/roles/${role.slug}` },
  };
}

export default async function VolunteerRolePage({ params }: Props) {
  const role = await getVolunteerRole((await params).slug);
  if (!role) notFound();

  const facts = [
    { label: "Team", value: role.crew },
    { label: "Time", value: role.time },
    { label: "Where", value: role.where },
  ].filter((f) => f.value);

  return (
    <>
      {/* HERO */}
      <section className="st-top bg-white">
        <div className="st-wrap">
          <div className="st-t st-k flex flex-col items-start gap-6 px-6 py-9 md:px-10 md:py-12">
            <Link
              href="/volunteer#roles"
              className="inline-flex min-h-11 items-center gap-2 text-[16px] font-semibold text-white hover:underline"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              All open roles
            </Link>
            <h1 className="font-sans balance" style={{ fontSize: "clamp(2.4rem, 4.6vw, 4rem)", lineHeight: 1 }}>
              {role.title}
            </h1>
            <p className="text-[16px] leading-[1.6] text-[#d6d6d6] md:text-[17px]">{role.summary}</p>
            {facts.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {facts.map((f) => (
                  <li key={f.label} className="inline-flex min-h-9 items-center rounded-[6px] bg-[#1c1c1c] px-4 py-1.5 text-[14px] text-white">
                    {f.value}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <Button href="#apply" variant="accent" size="lg">
                Apply for this role
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* THE ROLE */}
      <section className="st-wrap pt-2">
        <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <div className="st-t st-g flex flex-col p-6 md:p-10">
            <RoleList title="What you'll do" items={role.does} filled />
            {role.helps && <RoleList title="What helps" items={role.helps} />}
          </div>
          <aside className="st-t st-g flex flex-col gap-4 p-6 md:p-8">
            <h2 className="text-[24px] text-black">The short version</h2>
            <dl className="flex flex-col">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-4 border-t border-black/15 py-3 text-[16px] first:border-t-0">
                  <dt className="text-[#555]">{f.label}</dt>
                  <dd className="text-right font-semibold text-black">{f.value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 border-t border-black/15 py-3 text-[16px]">
                <dt className="text-[#555]">Paid</dt>
                <dd className="text-right font-semibold text-black">No, all of us volunteer</dd>
              </div>
            </dl>
            <Button href="#apply" variant="accent" size="lg">
              Apply for this role
            </Button>
          </aside>
        </div>
      </section>

      {/* APPLY */}
      <section id="apply" className="scroll-mt-24">
        <div className="mx-auto flex max-w-[900px] flex-col gap-8 px-5 py-16 md:px-6 md:py-20">
          <div className="flex flex-col gap-4">
            <h2 className="st-big text-black">Apply for {role.title}.</h2>
            <p className="text-[16px] leading-[1.6] text-[#222]">
              A few minutes, that&rsquo;s all. Someone from the team will be in touch to have a chat.
            </p>
          </div>
          <VolunteerForm role={role} />
        </div>
      </section>
    </>
  );
}

function RoleList({ title, items, filled = false }: { title: string; items: string[]; filled?: boolean }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-5 border-t border-black/15 py-8 first:border-t-0 first:pt-0">
      <h2 className="text-[26px] text-black md:text-[32px]">
        {title}
      </h2>
      <ul className="flex flex-col gap-3">
        {items.map((d) => (
          <li key={d} className="flex items-start gap-3 text-[16px] leading-[1.6] text-[#222]">
            <span
              aria-hidden
              className={
                "mt-[9px] h-2.5 w-2.5 shrink-0 " +
                (filled ? "bg-[#e62b1e]" : "border-2 border-[#e62b1e]")
              }
            />
            <span>{d}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
