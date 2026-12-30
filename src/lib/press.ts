/**
 * Press coverage and gig listings shown in the "Press and gigs" section.
 * Only add pages that have been confirmed to be genuine and about this band.
 */
export const reviews = [
  {
    title: "Review of The Custard Screams EP",
    publisher: "Punk Rock Magazine",
    date: "2025-12-14",
    url: "https://punkrockmag.com/2025/12/14/the-custard-scream/",
    quote:
      "The Custard Screams' new three-track ST/EP feels like a solid snapshot of where the band is right now. Rooted in punk rock, the songs don't rely on speed alone—they breathe, groove, and give space for the message to land. It's straightforward music, but it's tight, well-executed, and honest, which makes it stick.",
  },
];

export interface Gig {
  title: string;
  venue: string;
  date: string;
  url: string;
  /** "tickets" links are only shown while the date is ahead. */
  linkType: "tickets" | "listing";
}

export const gigs: Gig[] = [
  {
    title: "Eclectic Shock",
    venue: "Walthamstow Trades Hall",
    date: "2027-01-16",
    url: "https://wegottickets.com/f/34564",
    linkType: "tickets",
  },
  {
    title: 'Punks For Charity "Class of \'79"',
    venue: "Bush Hall",
    date: "2026-09-05",
    url: "https://bushhall.seetickets.com/event/punks-for-charity-presents-class-of-79/bush-hall/3625627",
    linkType: "listing",
  },
];

/** True up to and including the day itself, by the date in London. */
export function isDateAhead(date: string, now: Date): boolean {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
  }).format(now);
  return today <= date;
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}
