import { ArriveAt } from "~/components/site/ArriveAt";
import { getCanonicalUrl } from "~/lib/metadata";

export const metadata = {
  title: "About Us",
  description: "Learn more about The Custard Screams.",
  alternates: { canonical: getCanonicalUrl("/about") },
};

export default function Page() {
  return <ArriveAt scene="about" />;
}
