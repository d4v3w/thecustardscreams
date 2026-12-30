import { ArriveAt } from "~/components/site/ArriveAt";
import { getCanonicalUrl } from "~/lib/metadata";

export const metadata = {
  title: "Music Downloads and Streaming",
  description: "The Custard Screams music downloads and streaming links.",
  alternates: { canonical: getCanonicalUrl("/music") },
};

export default function Page() {
  return <ArriveAt scene="music" />;
}
