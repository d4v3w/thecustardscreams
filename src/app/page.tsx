import type { Metadata } from "next";
import { getCanonicalUrl } from "~/lib/metadata";

export const metadata: Metadata = {
  alternates: { canonical: getCanonicalUrl() },
};

const band = {
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  name: "The Custard Screams",
  url: "https://www.thecustardscreams.com",
  logo: "https://www.thecustardscreams.com/android-chrome-512x512.png",
  genre: ["Post-Hardcore", "Punk Rock", "Rock"],
  location: { "@type": "Place", name: "London" },
  sameAs: [
    "https://thecustardscreams.bandcamp.com/",
    "https://www.youtube.com/@TheCustardScreams",
    "https://www.instagram.com/thecustardscreams",
  ],
};

/** The site itself is in the layout, so there is only data for search engines. */
export default function HomePage() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(band) }}
    />
  );
}
