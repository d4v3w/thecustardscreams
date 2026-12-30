import { render, screen } from "@testing-library/react";
import { LastShow, NextGig } from "./NextGig";

const clock = (now: string) => jest.useFakeTimers({ now: new Date(now) });

describe("NextGig", () => {
  afterEach(() => jest.useRealTimers());

  it("shows the next gig as a ticket until the day has passed", () => {
    clock("2027-01-16T12:00:00Z");
    render(<NextGig />);
    expect(screen.getByRole("link", { name: /Eclectic Shock/ })).toHaveAttribute(
      "href",
      "https://wegottickets.com/f/34564",
    );
    expect(screen.queryByText(/Last show/)).not.toBeInTheDocument();
  });

  it("then shows that gig as the last one, with no ticket link", () => {
    clock("2027-01-17T12:00:00Z");
    render(<NextGig />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("Last show: 16 January 2027")).toBeInTheDocument();
    expect(screen.getByText("Eclectic Shock")).toBeInTheDocument();    expect(screen.getByText("Next show to be announced")).toBeInTheDocument();
  });
});

describe("LastShow", () => {
  afterEach(() => jest.useRealTimers());

  it("is absent while a gig is ahead", () => {
    clock("2027-01-16T12:00:00Z");
    const { container } = render(<LastShow />);
    expect(container).toBeEmptyDOMElement();
  });

  it("names the last gig once nothing is ahead", () => {
    clock("2027-01-17T12:00:00Z");
    render(<LastShow />);
    expect(screen.getByText("Last show: 16 January 2027")).toBeInTheDocument();
  });
});
