"use client";

import { useSyncExternalStore } from "react";
import { formatDate, gigs, isDateAhead } from "~/lib/press";

const subscribe = () => () => undefined;

/**
 * The next show as a ticket stub. Decided in the browser, so a static build
 * cannot keep selling a gig that has been; the server's page points at the list instead.
 */
export function NextGig() {
  const url = useSyncExternalStore(
    subscribe,
    () =>
      gigs
        .filter((gig) => isDateAhead(gig.date, new Date()))
        .sort((a, b) => a.date.localeCompare(b.date))[0]?.url ?? null,
    () => undefined,
  );
  const gig = gigs.find((item) => item.url === url);

  if (!gig) {
    return (
      <p className="tcs-ticket">
        {url === undefined
          ? "See all dates for the next show"
          : "Next show to be announced"}
      </p>
    );
  }

  return (
    <a
      className="tcs-ticket"
      href={gig.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="tcs-ticket-when">{formatDate(gig.date)}</span>
      <strong>{gig.title}</strong>
      <span>{gig.venue}</span>
      <span className="tcs-ticket-stub">
        {gig.linkType === "tickets" ? "Tickets" : "Details"}
      </span>
    </a>
  );
}
