import { ImageCarousel } from "~/components/carousel";
import { media, mediaCaption, newestFirst } from "~/lib/media";
import { getCanonicalUrl } from "~/lib/metadata";

export const metadata = {
  title: "Gallery",
  description: "The Custard Screams gig posters, photos and artwork.",
  alternates: {
    canonical: getCanonicalUrl("/gallery"),
  },
};

export default function GalleryPage() {
  return (
    <article className="flex flex-col items-center justify-center p-4 md:p-6">
      <div className="w-full max-w-4xl">
        <h1 className="text-xl font-bold text-amber-400">
          The Custard Screams Gallery
        </h1>
        <p>Posters and artwork, newest first. Select one to see it full size.</p>
        <ImageCarousel
          images={newestFirst(media).map((item) => ({
            id: item.id,
            src: item.src,
            alt: item.alt,
            width: item.width,
            height: item.height,
            caption: mediaCaption(item),
          }))}
          ariaLabel="Media gallery"
          className="mt-3"
        />
      </div>
    </article>
  );
}
