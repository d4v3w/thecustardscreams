import { ConditionalBandsintownWidget } from "~/components/cookie/ConditionalBandsintownWidget";
import PressAndGigs from "~/components/PressAndGigs";
import { LastShow } from "~/components/site/NextGig";
import { Sheet } from "~/components/site/Sheet";
import { getCanonicalUrl } from "~/lib/metadata";

export const metadata = {
  title: "Live Shows, Gigs & Events",
  description:
    "The Custard Screams live show dates, gigs and tour events. Including past shows and upcoming performances.",
  alternates: { canonical: getCanonicalUrl("/live-shows") },
};

export default function LiveShowsPage() {
  return (
    <Sheet label="All dates" scene="shows" look="dates">
      <h2>All dates</h2>
      <LastShow />
      <ConditionalBandsintownWidget artistId="id_15623695" />
      <PressAndGigs />
    </Sheet>
  );
}
