/**
 * The band's media record: gig posters, band photos and artwork. This list is
 * the only source for the gallery, the past shows and
 * /media.json, so adding an item here is all it takes.
 *
 * Images are hosted on UploadThing only: list the URL, never commit the file or
 * serve it from this site (that includes next/image). List only images the band
 * hosts itself, and leave out any date or venue that is not known.
 */
import { LOGO } from "./band";
import { formatDate, gigs, isDateAhead } from "./press";

export interface MediaItem {
  id: string;
  kind: "poster" | "photo" | "artwork";
  /** Absolute URL of the hosted image. */
  src: string;
  alt: string;
  title: string;
  /** The file's own size, so that its space is kept while it loads. */
  width?: number;
  height?: number;
  /** ISO day, e.g. 2025-05-31. */
  date?: string;
  venue?: string;
  place?: string;
}

export const media: readonly MediaItem[] = [
  {
    id: "poster-2025-11-21",
    kind: "poster",
    src: "https://xnrw2k7p6j.ufs.sh/f/kor843t3OqX1jhiX7K9CW63sKRVJPxiQH09w81nhzYZI5bMg",
    alt: "The Custard Screams at Freaks and Geeks - Stratford, London, November 21st 2025",
    title: "Philanthropunks 2025 poster",
    width: 1447,
    height: 2048,
    date: "2025-11-21",
    venue: "Freaks and Geeks",
    place: "Stratford, London",
  },
  {
    id: "poster-2025-05-31",
    kind: "poster",
    src: "https://xnrw2k7p6j.ufs.sh/f/kor843t3OqX12Faf3d4f6C7O5UiyzsSR8NkawKYFJxpQXubM",
    alt: "The Custard Screams at Freaks and Geeks - Stratford, London, May 31st 2025",
    title: "Philanthropunks poster",
    width: 1131,
    height: 1600,
    date: "2025-05-31",
    venue: "Freaks and Geeks",
    place: "Stratford, London",
  },
  {
    id: "logo",
    kind: "artwork",
    src: "https://xnrw2k7p6j.ufs.sh/f/kor843t3OqX1jT0o1Y9CW63sKRVJPxiQH09w81nhzYZI5bMg",
    alt: "The Custard Screams logo: a skull dripping with custard inside a ring bearing the band's name",
    title: "Band logo",
  },
];

/** Newest first; undated items go last, in the order listed. */
export function newestFirst(items: readonly MediaItem[]): MediaItem[] {
  return [...items].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? ""),
  );
}

export function mediaCaption({ title, venue, place, date }: MediaItem): string {
  return [title, venue, place, date && formatDate(date)]
    .filter(Boolean)
    .join(", ");
}

export interface PastShow {
  date: string;
  name: string;
  where?: string;
}

/**
 * The latest show before today, from the gig list and the dated posters: a gig
 * that has only just been is in the first and has no poster here yet.
 */
export function lastShow(now: Date): PastShow | undefined {
  const listed = gigs.map(({ date, title, venue }) => ({
    date,
    name: title,
    where: venue,
  }));
  const postered = media.flatMap(({ kind, date, venue, place }) =>
    kind === "poster" && date && venue
      ? [{ date, name: venue, where: place }]
      : [],
  );
  return [...listed, ...postered]
    .filter((show) => !isDateAhead(show.date, now))
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

/** The file to show for an item. The listed logo is small, so use the large one. */
export function pictureOf({ id, src, width, height }: MediaItem) {
  return id === "logo" ? LOGO : { src, width, height };
}
