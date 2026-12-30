"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { Sheet } from "./Sheet";

/** One dialog for the record: it stays open while the songs change inside it. */
export function RecordSheet({
  title,
  path,
  tracks,
  children,
}: {
  title: string;
  path: string;
  tracks: { slug: string; title: string }[];
  children: ReactNode;
}) {
  const slug = useSelectedLayoutSegment();
  const song = tracks.find((track) => track.slug === slug);

  return (
    <Sheet
      label={song?.title ?? title}
      scene="music"
      look={song ? "song" : "record"}
    >
      {children}
      <nav aria-label={`Songs on ${title}`} className="tcs-tracks">
        <ol>
          {tracks.map((track) => (
            <li key={track.slug}>
              {/* replace: Back closes the record, however many songs were read */}
              <Link
                href={`${path}/${track.slug}`}
                replace
                scroll={false}
                aria-current={track === song ? "page" : undefined}
              >
                {track.title}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </Sheet>
  );
}
