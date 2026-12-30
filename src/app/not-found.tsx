import { Sheet } from "~/components/site/Sheet";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Sheet label="Page not found" scene="home" look="text">
      <h2>Lost in the pit</h2>
      <p>There is no page at this address. Close this to get to the site.</p>
    </Sheet>
  );
}
