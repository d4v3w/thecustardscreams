import { render, screen } from "@testing-library/react";
import { isDateAhead } from "~/lib/press";
import PressAndGigs from "./PressAndGigs";

const tickets = () =>
  screen.queryByRole("link", { name: "Tickets for Eclectic Shock" });

describe("PressAndGigs", () => {
  afterEach(() => jest.useRealTimers());

  it("counts the gig day itself as ahead, by London time", () => {
    const date = "2027-01-16";
    expect(isDateAhead(date, new Date("2027-01-16T23:59:00Z"))).toBe(true);
    expect(isDateAhead(date, new Date("2027-01-17T00:00:00Z"))).toBe(false);
  });

  it("shows the ticket link while the gig is ahead", () => {
    jest.useFakeTimers({ now: new Date("2026-12-26T12:00:00Z") });
    render(<PressAndGigs />);
    expect(tickets()).toHaveAttribute(
      "href",
      "https://wegottickets.com/f/34564",
    );
  });

  it("drops the ticket link afterwards but keeps the gig and other links", () => {
    jest.useFakeTimers({ now: new Date("2027-01-17T12:00:00Z") });
    render(<PressAndGigs />);
    expect(tickets()).not.toBeInTheDocument();
    expect(screen.getByText(/Walthamstow Trades Hall/)).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });
});
