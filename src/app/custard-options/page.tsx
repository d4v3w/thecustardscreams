import { Options } from "./Options";
import "./options.css";

/**
 * Prototype for issue 170, never merged: the real site with a choice of custard
 * between its sections. Everything here loads on this address only.
 */
export const metadata = {
  title: "Custard options",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Options />;
}
