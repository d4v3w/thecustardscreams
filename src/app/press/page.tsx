import { Sheet } from "~/components/site/Sheet";
import { getCanonicalUrl } from "~/lib/metadata";
import { formatDate, reviews } from "~/lib/press";

export const metadata = {
  title: "Press",
  description: "Reviews of The Custard Screams.",
  alternates: { canonical: getCanonicalUrl("/press") },
};

export default function PressPage() {
  return (
    <Sheet label="Press" scene="home" look="press">
      {reviews.map((review) => (
        <article key={review.url}>
          <h2>{review.publisher}</h2>
          <blockquote cite={review.url}>
            <p>{review.quote}</p>
          </blockquote>
          <p>
            <a href={review.url} target="_blank" rel="noopener noreferrer">
              {review.title}
            </a>
            , {formatDate(review.date)}
          </p>
        </article>
      ))}
    </Sheet>
  );
}
