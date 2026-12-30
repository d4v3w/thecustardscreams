import { Player } from "~/components/site/Player";
import { Sheet } from "~/components/site/Sheet";
import { VIDEO } from "~/lib/band";
import { getCanonicalUrl } from "~/lib/metadata";

export const metadata = {
  title: "Would You, the video",
  description: "The official performance video of Would You by The Custard Screams.",
  alternates: { canonical: getCanonicalUrl("/music/video") },
};

export default function VideoPage() {
  return (
    <Sheet label="Would You, the video" scene="music" look="video">
      <h2>Would You</h2>
      <Player
        className="tcs-screen"
        title={VIDEO.title}
        src={`https://www.youtube-nocookie.com/embed/${VIDEO.id}?autoplay=1`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...VIDEO.still} alt="" />
        <span>
          <span aria-hidden="true">▶</span> Play the video
        </span>
      </Player>
      <p>Official performance video. Playing it loads YouTube.</p>
    </Sheet>
  );
}
