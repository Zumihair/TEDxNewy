import { Clock } from "lucide-react";

// Read-only copy of Cal's event info panel. Values come from the real Cal.com
// event types `remote` (8062661) and `remote-7day` (8062662), read on
// 2026-11-30: title "Remote Meeting", location Google Meet, host Will Berry,
// no description set (so none is shown). Duration is fixed per page.
const EVENT_TITLE = "Remote Meeting";
const HOST = "Will Berry";
const AVATAR = "https://app.cal.com/api/avatar/b374c687-ab5c-44be-98e1-2023fdc2bbde.png";

function MeetLogo() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="#00832d" d="M12 12 7 7.2V4.5A1.5 1.5 0 0 1 8.5 3H12z" />
      <rect x="2" y="7" width="12" height="10" rx="2" fill="#00832d" />
      <path fill="#00ac47" d="m15 10.5 5-3.5v10l-5-3.5z" />
    </svg>
  );
}

export default function EventPanel({ minutes }: { minutes: number }) {
  return (
    <aside className="mb-6 md:mb-0 md:pt-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={AVATAR}
        alt=""
        width={24}
        height={24}
        className="mb-2 h-6 w-6 rounded-full object-cover"
      />
      <p className="text-[14px] font-medium text-[#6b6560]">{HOST}</p>
      <h2
        className="mt-1 font-sans text-[#000000] tracking-[-0.01em]"
        style={{ fontSize: 24, lineHeight: 1.2, fontWeight: 600 }}
      >
        {EVENT_TITLE}
      </h2>
      <ul className="mt-4 space-y-3 text-[15px] font-medium text-[#2a2521]">
        <li className="flex items-center gap-2">
          <Clock size={18} strokeWidth={1.8} aria-hidden="true" />
          <span>{minutes} minutes</span>
        </li>
        <li className="flex items-center gap-2">
          <MeetLogo />
          <span>Google Meet</span>
        </li>
      </ul>
    </aside>
  );
}
