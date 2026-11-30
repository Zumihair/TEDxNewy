import { redirect } from "next/navigation";

// The bare /meet offers no choices. Each booking page is one fixed event and
// duration (see [slug]/page.tsx). The X-Robots-Tag header (next.config.js)
// still marks this path noindex.
export default function MeetIndex() {
  redirect("/");
}
