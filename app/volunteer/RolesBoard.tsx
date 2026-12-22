"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ds";
import type { VolunteerRole } from "@/lib/volunteer-roles";
import { useApply } from "./ApplyModal";

/**
 * The "Open roles" board on /volunteer. One role renders as a single feature
 * card; two or more become a list beside a detail panel. Every role's Apply opens the
 * application modal (ApplyModal.tsx) with that role prefilled.
 */

export default function RolesBoard({ roles }: { roles: VolunteerRole[] }) {
  const [selected, setSelected] = useState<string>(roles[0]?.slug ?? "");
  const panelRef = useRef<HTMLDivElement>(null);

  // Below lg the panel sits under the list, so bring it into view on a pick.
  const pick = (slug: string) => {
    setSelected(slug);
    if (!window.matchMedia("(min-width: 1024px)").matches) {
      requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };

  const shown = roles;
  const active = shown.find((r) => r.slug === selected) ?? shown[0];

  if (roles.length === 0) return null;
  if (roles.length === 1) return <RolePanel role={roles[0]} wide />;

  return (
    <div className="grid items-start gap-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <ul className="grid gap-2">
        {shown.map((r) => {
          const on = r.slug === active?.slug;
          return (
            <li key={r.slug}>
              <button
                type="button"
                onClick={() => pick(r.slug)}
                aria-pressed={on}
                className={
                  "st-t flex min-h-[60px] w-full items-center justify-between gap-3 px-5 py-3 text-left md:min-h-[92px] md:px-6 md:py-5 " +
                  (on ? "st-r" : "st-g text-black hover:bg-[#e6e6e6]")
                }
              >
                <span className="font-sans text-[18px] font-bold leading-[1.2] md:text-[23px]" style={{ fontStretch: "118%" }}>
                  {r.title}
                </span>
                <svg aria-hidden className="shrink-0" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>
      <div ref={panelRef} className="scroll-mt-24 lg:sticky lg:top-24">
        {active && <RolePanel role={active} />}
      </div>
    </div>
  );
}

function RolePanel({ role, wide = false }: { role: VolunteerRole; wide?: boolean }) {
  const apply = useApply();
  return (
    <div className="st-t st-k p-6 md:p-10">
      <div className={"relative grid gap-8 " + (wide ? "md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-14" : "")}>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap gap-2">
            <Pill tone="red">{role.crew}</Pill>
            <Pill tone="dark">{role.time}</Pill>
            <Pill tone="dark">{role.where}</Pill>
          </div>
          <h3
            className="text-[32px] text-white md:text-[44px]"
          >
            {role.title}
          </h3>
          <p className="text-[16px] leading-[1.6] text-white/85">{role.summary}</p>
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <div className="text-[16px] font-bold text-white">What you could do</div>
            <ul className="flex flex-col gap-2.5">
              {role.does.map((d) => (
                <li key={d} className="flex items-start gap-3 text-[16px] leading-[1.5] text-white/90">
                  <span aria-hidden className="mt-[7px] h-2 w-2 shrink-0 bg-[#e62b1e]" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
          {role.helps && role.helps.length > 0 && (
            <div className="flex flex-col gap-3">
              <div className="text-[16px] font-bold text-white">What helps</div>
              <ul className="flex flex-col gap-2.5">
                {role.helps.map((h) => (
                  <li key={h} className="flex items-start gap-3 text-[16px] leading-[1.5] text-white/90">
                    <span aria-hidden className="mt-[7px] h-2 w-2 shrink-0 border-2 border-[#e62b1e]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <Button variant="accent" size="lg" onClick={() => apply(role)}>
              Apply for this role
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Pill({ tone, children }: { tone: "red" | "dark"; children: React.ReactNode }) {
  const cls = tone === "red" ? "bg-[#e62b1e] text-white" : "bg-[#1c1c1c] text-white";
  return <span className={"inline-flex min-h-8 items-center rounded-[6px] px-3 py-1 text-[14px] font-semibold leading-tight " + cls}>{children}</span>;
}

export function GhostX({ className }: { className?: string }) {
  return (
    <svg viewBox="40 40 1004.33 983.67" aria-hidden className={className}>
      {/* The TEDx X from the brand hub (public/brand/lockups/TEDxNewy-X-*.svg). */}
      <path fill="currentColor" fillRule="evenodd" d="M 679.503 41.283 C 673.746 43.126, 668.810 49.904, 655.348 74.456 C 644.020 95.116, 616.069 143.794, 597.041 176 C 591.680 185.075, 585.111 196.550, 582.443 201.500 C 579.776 206.450, 574.170 216.125, 569.986 223 C 565.801 229.875, 559.030 241.522, 554.939 248.881 C 550.847 256.241, 545.875 264.104, 543.888 266.355 C 538.442 272.525, 537.385 271.599, 525.082 249.885 C 519.353 239.773, 509.041 221.610, 502.168 209.522 C 495.294 197.435, 487.469 183.091, 484.777 177.647 C 482.086 172.203, 477.371 163.643, 474.301 158.624 C 471.230 153.606, 463.149 139.243, 456.342 126.707 C 449.535 114.170, 440.198 97.694, 435.591 90.093 C 430.985 82.492, 424.473 70.924, 421.120 64.386 C 417.586 57.495, 412.883 50.084, 409.929 46.750 L 404.834 41 228.417 41 L 52 41 52 45.312 C 52 49.167, 53.253 51.477, 63.799 67.062 C 70.289 76.653, 83.199 95.750, 92.488 109.500 C 101.777 123.250, 110.816 136.300, 112.575 138.500 C 114.333 140.700, 118.920 147.523, 122.768 153.662 C 126.616 159.801, 134.698 171.726, 140.728 180.162 C 159.876 206.948, 180.901 237.701, 229.838 310.500 C 240.560 326.450, 252.609 344, 256.614 349.500 C 265.566 361.794, 301.016 414.078, 311.675 430.708 C 317.817 440.289, 319.984 442.924, 321.750 442.958 C 323.439 442.989, 324 443.591, 324 445.371 C 324 448.193, 347.434 483.457, 360.149 499.768 C 374.422 518.078, 374.592 521, 362.402 538.500 C 348.628 558.274, 327.908 588.696, 301.103 628.500 C 260.586 688.668, 243.698 713.459, 239.380 719.109 C 237.114 722.074, 232.431 729, 228.972 734.500 C 225.513 740, 216.301 753.725, 208.500 765 C 200.698 776.275, 187.701 795.400, 179.615 807.500 C 171.530 819.600, 157.808 839.850, 149.121 852.500 C 116.901 899.418, 94.907 931.979, 83.937 949 C 77.734 958.625, 69.636 970.550, 65.942 975.500 C 62.248 980.450, 54.888 990.800, 49.585 998.500 C 40.136 1012.219, 39.955 1012.590, 40.554 1017 C 40.890 1019.475, 41.469 1021.819, 41.840 1022.208 C 43.144 1023.574, 389.550 1023.311, 392.107 1021.943 C 396.715 1019.477, 405.242 1006.870, 422.508 977 C 429.026 965.725, 440.859 945.475, 448.806 932 C 456.752 918.525, 467.216 900.474, 472.060 891.887 C 476.903 883.300, 483.312 872.500, 486.301 867.887 C 489.291 863.274, 494.783 853.650, 498.507 846.500 C 502.231 839.350, 507.168 830.800, 509.479 827.500 C 511.789 824.200, 515.391 818.350, 517.484 814.500 C 519.577 810.650, 524.632 801.988, 528.719 795.250 C 538.098 779.787, 539.314 779.413, 546.609 789.750 C 551.853 797.182, 600.692 877.914, 615.656 903.888 C 620.849 912.901, 629.757 927.554, 635.452 936.448 C 641.147 945.343, 648.843 957.994, 652.555 964.560 C 666.793 989.751, 680.454 1011.377, 685.729 1017.074 L 691.221 1023.006 866.851 1022.753 L 1042.481 1022.500 1043.352 1017.732 C 1044.223 1012.966, 1044.222 1012.964, 1038.258 1005.232 C 1032.413 997.656, 1013.104 969.418, 974.164 911.500 C 963.440 895.550, 951.160 877.711, 946.874 871.857 C 942.589 866.004, 936.652 857.165, 933.682 852.215 C 930.712 847.265, 926.287 840.579, 923.849 837.357 C 921.410 834.136, 911.874 820.250, 902.657 806.500 C 893.440 792.750, 878.665 770.925, 869.825 758 C 860.984 745.075, 841.280 716.050, 826.039 693.500 C 810.798 670.950, 795.475 648.450, 791.988 643.500 C 788.501 638.550, 773.516 616.500, 758.687 594.500 C 743.858 572.500, 727.993 549.477, 723.433 543.337 C 713.048 529.356, 712 527.305, 712 520.968 C 712 516.666, 712.535 515.163, 715.310 511.668 C 717.130 509.376, 720.604 504.350, 723.029 500.500 C 725.454 496.650, 734.900 482.700, 744.019 469.500 C 753.138 456.300, 767.462 435.375, 775.850 423 C 784.238 410.625, 797.901 390.600, 806.212 378.500 C 814.523 366.400, 829.491 344.350, 839.473 329.500 C 849.455 314.650, 860.813 298.202, 864.714 292.948 C 868.614 287.694, 881.221 269.469, 892.730 252.448 C 904.238 235.427, 921.031 210.700, 930.048 197.500 C 954.208 162.128, 956.770 158.168, 958.603 153.371 C 959.838 150.137, 960.821 148.993, 962.386 148.972 C 963.876 148.952, 965.519 147.253, 967.950 143.222 C 969.848 140.075, 980.402 124.225, 991.403 108 C 1031.775 48.456, 1032.173 47.830, 1031.488 45.052 C 1031.142 43.648, 1030.553 42.199, 1030.179 41.831 C 1028.771 40.444, 683.809 39.905, 679.503 41.283" />
    </svg>
  );
}
