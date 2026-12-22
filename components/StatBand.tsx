import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export type StatItem = {
  value: string;
  suffix?: string;
  label: ReactNode;
  sub?: string;
  /** When given, the whole tile links there rather than sitting as a plain number. */
  href?: string;
};

const TILES = ["st-k", "st-r", "st-g"];

/**
 * The stat tiles used on the home page, shared so /mission, /team and /talks
 * read the same way. Three or four tiles; on a phone four wrap to two rows and
 * three stay on one.
 */
export default function StatBand({ items }: { items: StatItem[] }) {
  const cols = items.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4";
  return (
    <section className="st-wrap my-2">
      <div className={`grid gap-2 ${cols}`}>
        {items.map((s, i) => (
          <Stat key={i} {...s} tile={TILES[i % TILES.length]} />
        ))}
      </div>
    </section>
  );
}

export function Stat({ value, suffix, label, sub, href, tile = "st-k" }: StatItem & { tile?: string }) {
  // "%" and "+" stay big; a word like "Million" sits small beside the number.
  const wordSuffix = !!suffix && /[a-z]/i.test(suffix);
  const cls = `st-t ${tile} flex min-h-[170px] min-w-0 flex-col justify-end p-3 sm:p-5 md:min-h-[230px] md:p-7`;
  const body = (
    <>
      <div
        className="font-bold leading-[0.95] tracking-[-0.03em]"
        style={{ fontSize: "clamp(2.1rem, 6vw, 5rem)", fontStretch: "118%" }}
      >
        <span className="tabular">{value}</span>
        {suffix &&
          (wordSuffix ? (
            <span className="ml-1.5 inline-block text-[max(16px,0.32em)] tracking-normal">{suffix}</span>
          ) : (
            <span>{suffix}</span>
          ))}
      </div>
      <div
        className={`mt-3 text-[16px] font-semibold leading-[1.3] ${href ? "underline-offset-4 group-hover:underline" : ""}`}
      >
        {label}
      </div>
      {sub && <div className="mt-1.5 text-[14px] leading-[1.35]">{sub}</div>}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`group ${cls}`}>
        <ArrowRight aria-hidden className="absolute right-3 top-3 h-6 w-6 md:right-6 md:top-6" strokeWidth={2.5} />
        {body}
      </Link>
    );
  }
  return <div className={cls}>{body}</div>;
}
