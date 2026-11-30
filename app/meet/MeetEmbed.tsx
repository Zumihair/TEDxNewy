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

export default function MeetEmbed({
  calLink,
  panel,
}: {
  calLink: string;
  /** Read-only event info shown beside the calendar (left on desktop). */
  panel?: React.ReactNode;
}) {
  const router = useRouter();
  const [booked, setBooked] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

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
        // Hides Cal's event panel, which holds the duration picker, so the
        // fixed ?duration= in calLink cannot be changed by the visitor.
        hideEventTypeDetails: true,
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
      cal("on", { action: "bookingSuccessfulV2", callback: onBooked });
      cal("on", { action: "bookingSuccessful", callback: onBooked });
    })();
    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [onBooked]);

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
    <div className="md:grid md:grid-cols-[260px_1fr] md:gap-8">
      {panel}
      <div className="-mx-4 min-w-0 md:mx-0">
        <Cal
          calLink={calLink}
          config={{
            layout: "month_view",
            theme: "light",
            "metadata[brand]": BRAND,
          }}
          style={{ width: "100%" }}
        />
      </div>
    </div>
  );
}
