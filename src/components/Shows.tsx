import { media, newestFirst } from '~/lib/media';
import { ImageCarousel } from './carousel';

const Shows = () => {
  const images = newestFirst(media).filter((item) => item.kind === "poster");

  return (
    <article className="p-2 md:p-3">
      <h2 className="text-xl font-bold text-amber-400">Previous shows</h2>
      <p>The Custard Screams previous shows</p>
      <ImageCarousel
        images={images}
        ariaLabel="Previous shows gallery"
        className="mt-3"
      />
    </article>
  );
};

Shows.displayName = "Shows";
export default Shows;
