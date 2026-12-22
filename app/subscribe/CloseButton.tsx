"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

/** Goes back if the last page was one of ours, otherwise home. */
export default function CloseButton() {
  const router = useRouter();
  return (
    <Link
      href="/"
      aria-label="Close"
      className="sb-close"
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const w = window as Window & {
          __txViews?: number;
          navigation?: { canGoBack: boolean };
        };
        const canGoBack =
          w.navigation?.canGoBack ??
          (window.history.length > 1 &&
            ((w.__txViews ?? 0) > 1 ||
              document.referrer.startsWith(`${window.location.origin}/`)));
        if (!canGoBack) return;
        e.preventDefault();
        router.back();
      }}
    >
      <X aria-hidden className="h-7 w-7" strokeWidth={2.5} />
    </Link>
  );
}
