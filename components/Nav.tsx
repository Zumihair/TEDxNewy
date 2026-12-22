import NavBar from "@/components/NavBar";
import { getEvents } from "@/lib/cms-content";
import type { NavConfig } from "@/lib/nav-fallback";

/**
 * Works out on the server which routes are salon pages, so the Salon lockup is
 * in the first HTML and never swaps in after load. Any event whose CMS kind is
 * "salon" counts, along with its gallery and sub-pages.
 */
export default async function Nav({ nav }: { nav?: NavConfig }) {
  const salons = await getEvents({ kind: "salon" });
  const salonPaths = [
    "/salons",
    "/newcastle-2050-salon",
    "/60-second-talk-night",
    // Youth Futures Lab is a "special" in the CMS but carries the Salon lockup.
    "/youth-futures-lab",
    "/events/youth-futures-lab",
    ...salons.flatMap((e) => [`/events/${e.slug}`, ...(e.linkUrl?.startsWith("/") ? [e.linkUrl] : [])]),
  ];
  return <NavBar nav={nav} salonPaths={salonPaths} />;
}
