import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "~/components/site/Player";
import { getCanonicalUrl } from "~/lib/metadata";
import { EP_PATH, songs } from "~/lib/songs";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return songs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const song = songs.find((item) => item.slug === slug);
  if (!song) return {};
  return {
    title: song.title,
    description: `${song.title} song breakdown and lyrics, taken from the debut self-titled EP by The Custard Screams.`,
    alternates: { canonical: getCanonicalUrl(`${EP_PATH}/${slug}`) },
  };
}

export default async function SongPage({ params }: Props) {
  const { slug } = await params;
  const song = songs.find((item) => item.slug === slug);
  if (!song) notFound();

  return (
    <article key={slug} className="tcs-song" data-song={slug}>
      <h2>{song.title}</h2>
      <div className="tcs-song-story">
        <Player
          className="tcs-bandcamp"
          title={`Bandcamp player: ${song.title}`}
          src={`https://bandcamp.com/EmbeddedPlayer/track=${song.track}/size=large/bgcol=000000/linkcol=fbbf24/tracklist=false/artwork=small/transparent=true/`}
        >
          <span aria-hidden="true">▶</span> Play on Bandcamp
        </Player>
        <p>
          {song.title} song breakdown and lyrics, taken from the debut{" "}
          <Link href={EP_PATH} replace scroll={false}>
            self-titled EP
          </Link>{" "}
          by The Custard Screams.
        </p>
        <blockquote>
          <p>{song.about}</p>
        </blockquote>
      </div>
      <section aria-labelledby="lyrics">
        <h3 id="lyrics">Lyrics</h3>
        <p className="tcs-lyrics">{song.lyrics}</p>
      </section>
    </article>
  );
}
