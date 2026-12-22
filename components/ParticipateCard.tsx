import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PhotoFill from "./PhotoFill";

export interface ParticipateCardProps {
  href: string;
  title: string;
  /** Paragraph copy for the "home" variant (the default). */
  body?: string;
  /** Short one-line description for the "panel" variant. */
  subtitle?: string | null;
  image?: string | null;
  gradient?: string | null;
  cta?: string;
  onClick?: () => void;
  /**
   * "home" (default): larger 4:5 card with a body paragraph, used on the
   * homepage and the contact page's "Apply to participate" grid.
   * "panel": compact 4:3 card with a one-line subtitle, used in the nav's
   * image-led menus.
   */
  variant?: "home" | "panel";
}

export default function ParticipateCard({
  href,
  title,
  body,
  subtitle,
  image,
  cta = "Learn more",
  onClick,
  variant = "home",
}: ParticipateCardProps) {
  const isPanel = variant === "panel";

  return (
    <Link
      href={href}
      onClick={onClick}
      className="group flex h-full flex-col gap-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e62b1e]"
    >
      {image && (
        <div className={`relative overflow-hidden rounded-[6px] bg-[#f1f1f1] ${isPanel ? "aspect-[16/10]" : "aspect-[4/3]"}`}>
          <PhotoFill src={image} alt="" sizes="(max-width: 768px) 100vw, 33vw" />
        </div>
      )}
      <div className={`flex flex-1 flex-col rounded-[6px] bg-[#f1f1f1] text-black ${isPanel ? "p-4" : "p-6"}`}>
        <h3 className="font-sans balance" style={{ fontSize: isPanel ? "1.2rem" : "1.6rem", lineHeight: 1.1 }}>
          {title}
        </h3>
        {isPanel
          ? subtitle && <p className="mt-1.5 text-[14px] text-[#555]">{subtitle}</p>
          : body && <p className="mt-3 text-[16px] leading-[1.5] text-[#222]">{body}</p>}
        <span className="mt-auto flex items-center gap-2 pt-4 text-[15px] font-bold text-[#e62b1e]">
          {cta}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2.25} aria-hidden />
        </span>
      </div>
    </Link>
  );
}
