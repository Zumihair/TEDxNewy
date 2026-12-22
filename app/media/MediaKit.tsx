"use client";

import { useRef, useState } from "react";
import { Copy, Download } from "lucide-react";

const BASE = "/brand/media/TEDxNewy-";

function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallback(text));
  }
  fallback(text);
  return Promise.resolve();
}

function fallback(text: string) {
  const t = document.createElement("textarea");
  t.value = text;
  document.body.appendChild(t);
  t.select();
  try {
    document.execCommand("copy");
  } catch {
    /* nothing more we can do */
  }
  t.remove();
}

/** A button that copies `text` and flashes "Copied" beside itself. */
export function CopyButton({
  text,
  label,
  className,
  children,
}: {
  text: string;
  label: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  async function onClick() {
    await copyText(text);
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  }
  return (
    <>
      <button type="button" onClick={onClick} className={className}>
        {children ?? (
          <>
            <Copy className="h-4 w-4" strokeWidth={2} />
            {label}
          </>
        )}
      </button>
      <span role="status" className="self-center text-[14px] text-[#555]">
        {copied ? "Copied" : ""}
      </span>
    </>
  );
}

export function Swatch({
  name,
  hex,
  fill,
}: {
  name: string;
  hex: string;
  fill: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await copyText(hex);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }}
      className="flex min-w-0 flex-col items-stretch gap-3 rounded-[6px] bg-white p-2 text-left"
      aria-label={`Copy ${name} ${hex}`}
    >
      <i
        className="block h-20 rounded-[6px] border border-[#ddd]"
        style={{ background: fill }}
      />
      <span className="px-1 pb-1">
        <b className="block text-[15px] font-semibold text-black">{name}</b>
        <small className="block text-[14px] tabular-nums text-[#555]">
          {copied ? "Copied" : hex}
        </small>
      </span>
    </button>
  );
}

const LOGOS = [
  {
    key: "Standard",
    title: "TEDxNewy logo",
    sub: "Main logo · PNG and SVG",
    alt: "TEDxNewy logo",
    wide: true,
    stage: "w-[min(340px,100%)]",
    fixedH: false,
  },
  {
    key: "Tagline-Horizontal",
    title: "Tagline, horizontal",
    sub: "PNG and SVG",
    alt: "Ideas change everything, horizontal",
    wide: false,
    stage: "w-[min(420px,100%)]",
    fixedH: false,
  },
  {
    key: "Tagline-Vertical",
    title: "Tagline, stacked",
    sub: "PNG and SVG",
    alt: "Ideas change everything, stacked",
    wide: false,
    stage: "h-[110px] w-auto",
    fixedH: true,
  },
];

export function LogoCards() {
  return (
    <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
      {LOGOS.map(({ key, ...l }) => (
        <LogoCard key={key} name={key} {...l} />
      ))}
    </div>
  );
}

function LogoCard({
  name,
  title,
  sub,
  alt,
  wide,
  stage,
  fixedH,
}: {
  name: string;
  title: string;
  sub: string;
  alt: string;
  wide: boolean;
  stage: string;
  fixedH: boolean;
}) {
  const [bg, setBg] = useState<"light" | "dark">("light");
  const colour = bg === "dark" ? "white" : "black";
  const src = `${BASE}${name}-${colour}`;
  return (
    <div
      className={`flex min-w-0 flex-col overflow-hidden rounded-[6px] bg-[#f1f1f1] ${
        wide ? "md:col-span-2" : ""
      }`}
    >
      <div
        className="m-2 flex h-[200px] items-center justify-center rounded-[6px] px-8 py-6 transition-colors duration-300"
        style={{ background: bg === "dark" ? "#000000" : "#ffffff" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${src}.png`} alt={alt} className={`block max-w-full ${fixedH ? "" : "h-auto"} ${stage}`} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 py-4">
        <div>
          <div className="text-[16px] font-semibold text-black">{title}</div>
          <div className="text-[14px] text-[#555]">{sub}</div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex gap-1 rounded-[6px] bg-white p-1">
            {(["light", "dark"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={bg === v}
                onClick={() => setBg(v)}
                className={`min-h-11 rounded-[6px] px-4 font-sans text-[14px] font-semibold capitalize ${
                  bg === v ? "bg-[#000000] text-white" : "text-[#555]"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {(["png", "svg"] as const).map((ext) => (
              <a
                key={ext}
                href={`${src}.${ext}`}
                download={`TEDxNewy-${name}-${colour}.${ext}`}
                className="inline-flex items-center gap-1.5 min-h-11 rounded-[6px] bg-black px-4 font-sans text-[14px] font-semibold text-white transition-colors hover:bg-[#e62b1e]"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={2} />
                {ext}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
