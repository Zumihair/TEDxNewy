"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Cal, { getCalApi } from "@calcom/embed-react";

// The brand is fixed by this page, so every booking made here carries it.
// Cal stores it as booking metadata.brand, which the meetings system reads to
// pick the TEDx reminder and recap look. Passed as a query param on the embed
// iframe URL (the same shape as ?metadata[brand]=tedx on a plain Cal link).
const BRAND = "tedx";

const REDIRECT_AFTER_MS = 6000;

// Phones only (same breakpoint as the layout switch).
const isPhone = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
// Clear the fixed site header when bringing the widget top into view.
const TOP_OFFSET = 84;

export default function MeetEmbed({ calLink }: { calLink: string }) {
  const router = useRouter();
  const [booked, setBooked] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrap = useRef<HTMLDivElement | null>(null);
  // Remounting Cal (key bump) returns the booker to its calendar step.
  const [calKey, setCalKey] = useState(0);
  // True once the visitor has moved past the calendar step (date or time tapped).
  const [moved, setMoved] = useState(false);

  // Bring the top of the widget (Cal's back arrow and date header) into view.
  const showWidgetTop = useCallback(() => {
    if (!isPhone() || !wrap.current) return;
    const top = wrap.current.getBoundingClientRect().top;
    if (top >= TOP_OFFSET - 4) return; // already visible
    window.scrollTo({ top: window.scrollY + top - TOP_OFFSET, behavior: "smooth" });
  }, []);

  const onStep = useCallback(() => {
    setMoved(true);
    // Let the iframe resize first. Not fired on first load (Cal only sends
    // __routeChanged when the visitor moves between steps).
    setTimeout(showWidgetTop, 150);
  }, [showWidgetTop]);

  const onBooked = useCallback(() => {
    setBooked(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => router.push("/"), REDIRECT_AFTER_MS);
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cal = await getCalApi();
      if (cancelled) return;
      cal("ui", {
        theme: "light",
        // Native three column booker: details left, calendar middle, times
        // right. The length is fixed by the Cal event type in calLink.
        hideEventTypeDetails: false,
        layout: "month_view",
        // Flatten Cal's booker so it blends into the white page: same
        // background as the page, no booker border or inner box.
        cssVarsPerTheme: {
          light: {
            "cal-brand": "#E62B1E",
            "cal-bg": "#ffffff",
            "cal-bg-muted": "#ffffff",
            "cal-border-booker": "transparent",
            "cal-border-booker-width": "0px",
          },
          dark: {
            "cal-brand": "#E62B1E",
            "cal-bg": "#ffffff",
            "cal-bg-muted": "#ffffff",
            "cal-border-booker": "transparent",
            "cal-border-booker-width": "0px",
          },
        },
      });
      cal("on", { action: "__routeChanged", callback: onStep });
      cal("on", { action: "bookingSuccessfulV2", callback: onBooked });
      cal("on", { action: "bookingSuccessful", callback: onBooked });
    })();
    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [onBooked, onStep]);

  if (booked) {
    return (
      <div
        role="status"
        className="rounded-[24px] border border-[#e7e1d8] bg-[#faf7f4] px-6 py-12 text-center md:px-12 md:py-16"
      >
        <h2
          className="font-sans text-[#000000] tracking-[-0.02em]"
          style={{ fontSize: "clamp(1.75rem, 4vw, 2.75rem)", lineHeight: 1.05, fontWeight: 500 }}
        >
          You&apos;re booked in.
        </h2>
        <p className="mx-auto mt-4 max-w-[480px] text-[17px] leading-[1.65] text-[#2a2521]">
          Thanks, we&apos;re looking forward to it. A confirmation is on its way to your inbox.
        </p>
        <p className="mt-6 text-[15px] text-[#4d4d4d]">
          Taking you to the TEDxNewy homepage in a moment.{" "}
          <Link href="/" className="font-medium text-[#c81e10] underline underline-offset-4">
            Go there now
          </Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <div ref={wrap}>
        <Cal
          key={calKey}
          calLink={calLink}
          config={{
            layout: "month_view",
            theme: "light",
            // Phones: calendar first, tap a date and the times replace it (two steps)
            // instead of one very tall stacked column. Desktop stays three columns.
            useSlotsViewOnSmallScreen: "true",
            "metadata[brand]": BRAND,
          }}
          style={{ width: "100%" }}
        />
      </div>
      {moved && (
        <div className="sticky bottom-3 z-10 mt-4 md:hidden">
          <button
            type="button"
            onClick={() => {
              setMoved(false);
              setCalKey((k) => k + 1);
              setTimeout(showWidgetTop, 50);
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#E62B1E] px-6 text-[16px] font-medium text-white shadow-[0_4px_14px_rgba(0,0,0,0.18)] active:bg-[#c81e10]"
          >
            Back to dates
          </button>
        </div>
      )}
    </>
  );
}
