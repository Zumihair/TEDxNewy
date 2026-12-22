"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FocusEvent } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { NAV_FALLBACK, type NavConfig } from "@/lib/nav-fallback";
import { useAnyModalOpen } from "@/lib/modal-open";

// Routes that own their own chrome. Public Nav stays out of the way.
// /signal/links is the QR-code link-tree microsite: standalone by design.
const HIDE_ON = ["/admin", "/dev/admin-preview", "/subscribe", "/feedback", "/signal/links", "/door"];

// On phones the bar never auto-hides above this, and ignores tiny scrolls.
const HIDE_AFTER = 160;
const DIRECTION_NOISE = 6;

type Item = { label: string; href: string | null; note?: string | null };
type Group = { key: string; label: string; items: Item[] };

export default function NavBar({ nav, salonPaths }: { nav?: NavConfig; salonPaths: string[] }) {
  const groups = useMemo<Group[]>(() => {
    const config = nav && nav.length > 0 ? nav : NAV_FALLBACK;
    const upcoming = (config.find((g) => g.key === "upcoming")?.items ?? []).map(
      (it) => ({
        label: it.label,
        href: it.href,
        note: it.badge ?? (it.href ? it.description : "Coming soon"),
      }),
    );
    return [
      {
        key: "events",
        label: "Events",
        items: [
          { label: "All events", href: "/events" },
          { label: "Signature", href: "/signature" },
          { label: "Salons", href: "/salons" },
          ...upcoming,
        ],
      },
      {
        key: "participate",
        label: "Get Involved",
        items: [
          { label: "Volunteer", href: "/volunteer" },
          { label: "Partner", href: "/partner" },
          { label: "Nominate a speaker", href: "/speak" },
        ],
      },
      {
        key: "about",
        label: "About",
        items: [
          { label: "Mission", href: "/mission" },
          { label: "Team", href: "/team" },
          { label: "Sponsors", href: "/sponsors" },
          { label: "Media", href: "/media" },
        ],
      },
    ];
  }, [nav]);

  const pathname = usePathname();
  const [retreated, setRetreated] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);
  // The bar hides while a full-screen modal is open.
  const anyModalOpen = useAnyModalOpen();

  const shouldHide = HIDE_ON.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  // Phones only: tuck away on the way down, return on the way up.
  useEffect(() => {
    let last = window.scrollY;
    setRetreated(false);
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < DIRECTION_NOISE) return;
      last = y;
      if (y < HIDE_AFTER || navRef.current?.contains(document.activeElement)) {
        setRetreated(false);
        return;
      }
      setRetreated(delta > 0 && window.matchMedia("(max-width: 700px)").matches);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMenu(null);
    setOpen(false);
    // Lets the close button on /subscribe know there is a page of ours to go back to.
    const w = window as Window & { __txPath?: string; __txViews?: number };
    if (w.__txPath !== pathname) {
      w.__txPath = pathname;
      w.__txViews = (w.__txViews ?? 0) + 1;
    }
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(null);
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Stop the page scrolling behind the open phone menu.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (shouldHide) return null;

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const openMenu = (key: string) => {
    cancelClose();
    setMenu(key);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setMenu(null), 120);
  };
  const onGroupBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenu(null);
  };

  // Salon pages carry the Salon lockup. Both lockups share a height, so the bar does not move.
  const isSalon = salonPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const barRetreated = anyModalOpen || (retreated && !open && !menu);
  const topLink =
    "inline-flex min-h-[44px] items-center gap-1 text-[16px] font-semibold text-black hover:text-[#e62b1e]";

  const drawerTop =
    "flex min-h-[52px] items-center border-b border-[#e5e5e5] text-[22px] font-bold last:border-b-0";

  return (
    <>
      <nav
        ref={navRef}
        aria-label="Main"
        className="fixed inset-x-0 z-50 border-b border-[#f1f1f1] bg-white transition-transform duration-300"
        // --banner-offset lets a page-specific promo banner push the bar down.
        style={{
          top: "var(--banner-offset, 0px)",
          transform: barRetreated ? "translateY(-115%)" : "translateY(0)",
        }}
        onFocus={() => setRetreated(false)}
      >
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center gap-3 px-3 min-[701px]:h-[76px] min-[701px]:px-6 min-[961px]:gap-5 min-[1100px]:gap-9">
          <Link href="/" aria-label="TEDxNewy home" className="mr-auto flex min-h-[44px] min-w-0 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/brand/lockups/TEDxNewy-${isSalon ? "Salon" : "Standard"}-black.svg`}
              alt={isSalon ? "TEDxNewy Salon" : "TEDxNewy"}
              width={isSalon ? 2173 : 1413}
              height={256}
              className={`w-auto min-[701px]:h-[26px] ${isSalon ? "h-[22px] max-[389px]:h-[18px]" : "h-[22px]"}`}
            />
          </Link>

          <div className="hidden items-center gap-5 min-[961px]:flex min-[1100px]:gap-9">
            <Link href="/talks" className={topLink}>
              Talks
            </Link>
            {groups.map((g) => {
              const expanded = menu === g.key;
              return (
                <div
                  key={g.key}
                  className="relative"
                  onMouseEnter={() => openMenu(g.key)}
                  onMouseLeave={scheduleClose}
                  onBlur={onGroupBlur}
                >
                  <button
                    type="button"
                    className={topLink}
                    aria-expanded={expanded}
                    aria-controls={`nav-${g.key}`}
                    onClick={(e) => {
                      // A mouse click on an already hovered menu keeps it open;
                      // keyboard activation (detail 0) toggles.
                      cancelClose();
                      setMenu(expanded && e.detail === 0 ? null : g.key);
                    }}
                  >
                    {g.label}
                    <ChevronDown
                      aria-hidden
                      className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  <ul
                    id={`nav-${g.key}`}
                    className={`absolute left-[-16px] top-full min-w-[230px] rounded-[6px] border border-[#e5e5e5] bg-white p-2 shadow-lg ${expanded ? "block" : "hidden"}`}
                  >
                    {g.items.map((it) => (
                      <li key={it.label}>
                        {it.href ? (
                          <Link
                            href={it.href}
                            onClick={() => setMenu(null)}
                            className="block rounded-[6px] px-3 py-3 text-[15px] font-semibold text-black hover:bg-[#f1f1f1]"
                          >
                            {it.label}
                            {it.note && (
                              <span className="block text-[13px] font-normal text-[#555]">{it.note}</span>
                            )}
                          </Link>
                        ) : (
                          <span className="block px-3 py-3 text-[15px] font-semibold text-[#666]">
                            {it.label}
                            <span className="block text-[13px] font-normal">{it.note}</span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            <Link href="/contact" className={topLink}>
              Contact
            </Link>
          </div>

          <Link href="/subscribe" className="st-navjoin">
            <span className="st-btn st-r">Join the list</span>
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="nav-drawer"
            onClick={() => setOpen((o) => !o)}
            className="flex h-11 w-11 shrink-0 items-center justify-center text-black min-[961px]:hidden"
          >
            {open ? <X aria-hidden className="h-6 w-6" /> : <Menu aria-hidden className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {/* Phone menu. A sibling of the bar, so no transformed ancestor traps it.
          Sized to sit on one screen: sub-links run two to a row. */}
      {open && !anyModalOpen && (
        <div
          id="nav-drawer"
          className="fixed inset-x-0 z-50 h-[calc(100dvh-68px-var(--banner-offset,0px))] overflow-y-auto overscroll-contain bg-white px-4 pb-4 text-black min-[701px]:h-[calc(100dvh-76px-var(--banner-offset,0px))] min-[961px]:hidden top-[calc(68px+var(--banner-offset,0px))] min-[701px]:top-[calc(76px+var(--banner-offset,0px))]"
        >
          <Link href="/talks" onClick={() => setOpen(false)} className={drawerTop}>
            Talks
          </Link>
          {groups.map((g) => (
            <div key={g.key} className="border-b border-[#e5e5e5] pb-1 pt-1.5">
              <p className="flex min-h-[40px] items-center text-[22px] font-bold">{g.label}</p>
              <ul className="grid grid-cols-2 gap-x-3">
                {g.items.map((it) => (
                  <li key={it.label}>
                    {it.href ? (
                      <Link
                        href={it.href}
                        onClick={() => setOpen(false)}
                        className="flex min-h-[44px] items-center text-[16px] leading-tight text-[#333]"
                      >
                        {it.label}
                      </Link>
                    ) : (
                      <span className="flex min-h-[44px] flex-col justify-center text-[16px] leading-tight text-[#666]">
                        {it.label} <span className="text-[13px]">{it.note}</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)} className={drawerTop}>
            Contact
          </Link>
        </div>
      )}
    </>
  );
}
