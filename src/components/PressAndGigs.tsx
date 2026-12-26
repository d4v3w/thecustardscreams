"use client";

import { useSyncExternalStore } from "react";
import { formatDate, gigs, isDateAhead, reviews, type Gig } from "~/lib/press";

const subscribe = () => () => undefined;

const GigLink = ({ gig }: { gig: Gig }) => {
  // Decided in the browser, so a static build cannot keep a ticket link up
  // after the gig. The server renders no ticket link.
  const ticketsOnSale = useSyncExternalStore(
    subscribe,
    () => isDateAhead(gig.date, new Date()),
    () => false,
  );

  if (gig.linkType === "tickets" && !ticketsOnSale) return null;

  return (
    <>
      {" - "}
      <a
        href={gig.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-amber-400 underline"
        aria-label={
          gig.linkType === "tickets"
            ? `Tickets for ${gig.title}`
            : `${gig.title}, as listed`
        }
      >
        {gig.linkType === "tickets" ? "Tickets" : "As listed"}
      </a>
    </>
  );
};

const PressAndGigs = () => (
  <article className="p-2 md:p-3">
    <h2 className="text-xl font-bold text-amber-400">Press and gigs</h2>
    <ul className="list-inside list-disc">
      {gigs.map((gig) => (
        <li key={gig.url}>
          {gig.title}, {gig.venue}, {formatDate(gig.date)}
          <GigLink gig={gig} />
        </li>
      ))}
      {reviews.map((review) => (
        <li key={review.url}>
          <a
            href={review.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 underline"
          >
            {review.title}
          </a>
          , {review.publisher}, {formatDate(review.date)}
        </li>
      ))}
    </ul>
  </article>
);

PressAndGigs.displayName = "PressAndGigs";
export default PressAndGigs;
