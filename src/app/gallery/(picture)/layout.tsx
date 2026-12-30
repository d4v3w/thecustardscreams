"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { Sheet } from "~/components/site/Sheet";
import { media, newestFirst } from "~/lib/media";

const pictures = newestFirst(media);

/**
 * One dialog for all pictures: it stays open while they change inside it. The
 * folder is a route group, so that /gallery itself stays outside it.
 */
export default function PictureLayout({ children }: { children: ReactNode }) {
  const id = useSelectedLayoutSegment();
  const at = pictures.findIndex((picture) => picture.id === id);
  const previous = pictures.at(at - 1);
  const next = pictures[(at + 1) % pictures.length];

  return (
    <Sheet
      label={pictures[at]?.title ?? "Picture"}
      scene="gallery"
      look="picture"
    >
      {children}
      {/* replace: Back closes the picture, however many were looked at */}
      <nav aria-label="Pictures" className="tcs-turn">
        {previous && (
          <Link href={`/gallery/${previous.id}`} replace scroll={false}>
            ← Previous
          </Link>
        )}
        {next && (
          <Link href={`/gallery/${next.id}`} replace scroll={false}>
            Next →
          </Link>
        )}
      </nav>
    </Sheet>
  );
}
