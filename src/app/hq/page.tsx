import { Sheet } from "~/components/site/Sheet";
import { HQ_URL } from "~/lib/band";
import { getCanonicalUrl } from "~/lib/metadata";

export const metadata = {
  title: "Custard HQ",
  description: "Custard HQ, the old custard factory.",
  alternates: { canonical: getCanonicalUrl("/hq") },
};

export default function HqPage() {
  return (
    <Sheet label="Custard HQ" scene="home" look="text">
      <h2>Custard HQ</h2>
      <p className="mb-4">The old custard factory.</p>
      <p className="mb-4">
        You are about to leave the main site and step inside. It is a side
        project we made for fun. Expect custard.
      </p>
      <p className="mb-4">
        <a className="tcs-button" href={HQ_URL}>
          Enter the factory
        </a>
      </p>
    </Sheet>
  );
}
