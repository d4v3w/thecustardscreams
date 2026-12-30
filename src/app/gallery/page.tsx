import { ArriveAt } from "~/components/site/ArriveAt";
import { getCanonicalUrl } from "~/lib/metadata";

export const metadata = {
  title: "Gallery",
  description: "The Custard Screams gig posters, photos and artwork.",
  alternates: { canonical: getCanonicalUrl("/gallery") },
};

export default function Page() {
  return <ArriveAt scene="gallery" />;
}
