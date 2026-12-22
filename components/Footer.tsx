"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ORG } from "@/lib/data";

// /signal/links (the QR-code link-tree microsite) owns its own chrome too.
const HIDE_ON = ["/admin", "/dev/admin-preview", "/subscribe", "/signal/links", "/door"];

export default function Footer() {
  const pathname = usePathname();
  const shouldHide = HIDE_ON.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (shouldHide) return null;
  return (
    <footer className="st-footer">
      <div className="st-wrap">
        <div className="st-fg">
          <div className="st-fbrand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/lockups/TEDxNewy-Standard-white.svg"
              alt="TEDxNewy"
              className="st-logo w-auto"
            />
            <div className="st-tag">Ideas change everything.</div>
            <div className="st-fsoc mt-6 flex items-center gap-2">
              {SOCIALS.map(({ label, href, Icon }) => {
                const external = href.startsWith("http");
                return (
                  <a
                    key={label}
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-white/20 text-white transition-colors hover:border-white/60"
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>

          <FooterCol title="Talks" href="/talks" />
          <FooterCol
            title="Events"
            href="/events"
            items={[
              { label: "Signature", href: "/signature" },
              { label: "Salons", href: "/salons" },
            ]}
          />
          <FooterCol
            title="Get Involved"
            items={[
              { label: "Volunteers", href: "/volunteer" },
              { label: "Partners", href: "/partner" },
              { label: "Speakers", href: "/speak" },
            ]}
          />
          <FooterCol
            title="About"
            items={[
              { label: "Mission", href: "/mission" },
              { label: "Team", href: "/team" },
              { label: "Sponsors", href: "/sponsors" },
              { label: "Media", href: "/media" },
              { label: "Contact", href: "/contact" },
            ]}
          />
        </div>

        <div className="st-ack">
          <div>
            <b className="!flex items-center gap-2">
              <svg
                width="24"
                height="16"
                viewBox="0 0 24 16"
                role="img"
                aria-label="Australian Aboriginal Flag"
                className="shrink-0 rounded-[2px]"
              >
                <rect width="24" height="8" fill="#000000" />
                <rect y="8" width="24" height="8" fill="#CC0000" />
                <circle cx="12" cy="8" r="3.6" fill="#FFCE00" />
              </svg>
              Acknowledgment of Country
            </b>
            {ORG.acknowledgment}
          </div>
          <div>
            <b>Access and inclusion</b>
            TEDxNewy is for everyone, regardless of ability, age, background,
            culture, gender or identity. If something would help you take part,
            whether an access requirement, a dietary need or anything else,
            please{" "}
            <Link href="/contact" className="text-white underline underline-offset-4">
              get in touch
            </Link>
            .
          </div>
        </div>

        <div className="st-legal">
          <span className="st-line">This independent TEDx event is operated under licence from TED.</span>
          <span className="st-line">
            © {new Date().getFullYear()} {ORG.legalName} · ACN {ORG.acn} · {ORG.formerly}
          </span>
          <div className="st-llinks mt-2 flex flex-wrap gap-x-5">
            {LEGAL.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="inline-flex min-h-[44px] items-center hover:text-white"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

const LEGAL = [
  ["Privacy", "/privacy"],
  ["Terms", "/terms"],
  ["Code of Conduct", "/code-of-conduct"],
  ["Contact", "/contact"],
] as const;

function FooterCol({
  title,
  href,
  items = [],
}: {
  title: string;
  /** Set when the heading is itself a page; it then carries a red arrow. */
  href?: string;
  items?: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h4>
        {href ? (
          <Link href={href} className="st-fhead">
            {title}
            <ArrowRight aria-hidden className="h-4 w-4 text-[#e62b1e]" strokeWidth={3} />
          </Link>
        ) : (
          title
        )}
      </h4>
      <ul>
        {items.map((it) => (
          <li key={it.label}>
            <Link href={it.href} className="block hover:text-white">
              {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const SOCIALS = [
  {
    label: "TEDxNewy on Instagram",
    href: `https://instagram.com/${ORG.handles.instagram.replace(/^@/, "")}`,
    Icon: InstagramIcon,
  },
  {
    label: "TEDxNewy on TikTok",
    href: `https://tiktok.com/${ORG.handles.tiktok}`,
    Icon: TikTokIcon,
  },
  {
    label: "TEDxNewy on LinkedIn",
    href: `https://www.linkedin.com/company/${ORG.handles.linkedin.replace(/^@/, "")}`,
    Icon: LinkedInIcon,
  },
  {
    label: `Email ${ORG.email}`,
    href: `mailto:${ORG.email}`,
    Icon: MailIcon,
  },
];

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <path d="m3.5 6.5 8.5 6 8.5-6" />
    </svg>
  );
}
