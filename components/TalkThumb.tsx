import type { TalkThumbSource } from "@/lib/talk-thumbs";

/** A talk's YouTube thumbnail in a 16:9 box, with nothing laid over it. */
export default function TalkThumb({ thumb, eager }: { thumb: TalkThumbSource; eager?: boolean }) {
  return (
    <span className="relative block aspect-video w-full overflow-hidden rounded-[6px] bg-black">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumb.src}
        alt=""
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="absolute left-1/2 top-1/2 w-auto max-w-none -translate-x-1/2 -translate-y-1/2"
        style={{ height: `${100 / (1 - 2 * thumb.inset)}%` }}
      />
    </span>
  );
}
