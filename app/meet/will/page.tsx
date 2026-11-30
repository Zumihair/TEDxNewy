import { redirect } from "next/navigation";

// Bare /meet/will offers no choices; send it home. The X-Robots-Tag header
// (next.config.js, /meet/:path*) still marks it noindex.
export default function MeetWillIndex() {
  redirect("/");
}
