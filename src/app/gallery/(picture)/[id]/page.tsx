import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { media, mediaCaption, pictureOf } from "~/lib/media";
import { getCanonicalUrl } from "~/lib/metadata";
import { formatDate } from "~/lib/press";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return media.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = media.find((picture) => picture.id === id);
  if (!item) return {};
  return {
    title: item.title,
    description: mediaCaption(item),
    alternates: { canonical: getCanonicalUrl(`/gallery/${id}`) },
  };
}

export default async function PicturePage({ params }: Props) {
  const { id } = await params;
  const item = media.find((picture) => picture.id === id);
  if (!item) notFound();

  return (
    <figure key={id} className="tcs-figure">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...pictureOf(item)} alt={item.alt} />
      <figcaption>
        <h2>{item.title}</h2>
        {item.venue && (
          <p>{[item.venue, item.place].filter(Boolean).join(", ")}</p>
        )}
        {item.date && <p>{formatDate(item.date)}</p>}
      </figcaption>
    </figure>
  );
}
