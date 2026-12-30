import { services } from "~/lib/band";
import { getCanonicalUrl } from "~/lib/metadata";
import { EP_PATH } from "~/lib/songs";

export const metadata = {
  title: "The Custard Screams EP",
  description:
    "The Custard Screams debut self-titled EP, available on all major streaming platforms - with song-by-song breakdowns and lyrics.",
  alternates: { canonical: getCanonicalUrl(EP_PATH) },
};

export default function RecordPage() {
  return (
    <div className="tcs-record">
      <h2>The Custard Screams EP</h2>
      <p>
        The debut self-titled EP is on all major streaming platforms, and free
        to listen to on Bandcamp. The songs below have their story and lyrics.
      </p>
      <ul>
        {services.map(([name, href]) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
