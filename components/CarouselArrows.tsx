import { ArrowLeft, ArrowRight } from "lucide-react";

/** The square previous and next buttons that sit on a carousel's heading line. */
export default function CarouselArrows({
  what,
  onStep,
  canPrev = true,
  canNext = true,
}: {
  what: string;
  onStep: (dir: 1 | -1) => void;
  canPrev?: boolean;
  canNext?: boolean;
}) {
  const cls =
    "flex h-11 w-11 items-center justify-center rounded-[6px] bg-black text-white disabled:opacity-35";
  return (
    <div className="flex shrink-0 gap-2">
      <button type="button" onClick={() => onStep(-1)} disabled={!canPrev} aria-label={`Previous ${what}`} className={cls}>
        <ArrowLeft aria-hidden className="h-5 w-5" strokeWidth={2} />
      </button>
      <button type="button" onClick={() => onStep(1)} disabled={!canNext} aria-label={`Next ${what}`} className={cls}>
        <ArrowRight aria-hidden className="h-5 w-5" strokeWidth={2} />
      </button>
    </div>
  );
}
