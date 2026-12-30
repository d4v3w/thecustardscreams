"use client";

import { useSyncExternalStore } from "react";
import { lastShow } from "~/lib/media";
import { formatDate, gigs, isDateAhead } from "~/lib/press";

const subscribe = () => () => undefined;

/**
 * Today and the next gig, decided in the browser, so a static build cannot keep
 * selling a gig that has been. Both are unknown on the server.
 */
function useShows() {
  const today = useSyncExternalStore(
    subscribe,
    () =>
      new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(
        new Date(),
      ),
    () => undefined,
  );
  if (!today) return undefined;

  const now = new Date(today);
  const next = gigs
    .filter((gig) => isDateAhead(gig.date, now))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  return { next, last: next ? undefined : lastShow(now) };
}

function PastTicket({ show }: { show: ReturnType<typeof lastShow> }) {
  if (!show) return <p className="tcs-ticket">Next show to be announced</p>;

  return (
    <p className="tcs-ticket" data-past>
      <span className="tcs-ticket-when">Last show: {formatDate(show.date)}</span>
      <strong>{show.name}</strong>
      <span>{show.where}</span>
      <span>Next show to be announced</span>    </p>
  );
}

/** The next show as a ticket stub, or else the last one. */
export function NextGig() {
  const shows = useShows();

  // The server's page points at the list instead.
  if (!shows) {
    return <p className="tcs-ticket">See all dates for the next show</p>;
  }

  const gig = shows.next;
  if (!gig) return <PastTicket show={shows.last} />;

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

/**
 * For the dates view: the widget keeps past dates behind a button, so the last
 * show is put beside it while nothing is ahead.
 */
export function LastShow() {
  const last = useShows()?.last;
  return last ? <PastTicket show={last} /> : null;
}
