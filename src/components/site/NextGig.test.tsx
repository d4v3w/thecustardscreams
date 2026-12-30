import { render, screen } from "@testing-library/react";
import { NextGig } from "./NextGig";

describe("NextGig", () => {
  afterEach(() => jest.useRealTimers());

  it("shows the next gig as a ticket until the day has passed", () => {
    jest.useFakeTimers({ now: new Date("2027-01-16T12:00:00Z") });
    render(<NextGig />);
    expect(screen.getByRole("link", { name: /Eclectic Shock/ })).toHaveAttribute(
      "href",
      "https://wegottickets.com/f/34564",
    );
  });

  it("offers no ticket when nothing is ahead", () => {
    jest.useFakeTimers({ now: new Date("2027-01-17T12:00:00Z") });
    render(<NextGig />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Next show to be announced")).toBeInTheDocument();
  });
});
