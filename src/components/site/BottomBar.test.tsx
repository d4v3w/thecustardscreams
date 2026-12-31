import { render, screen, within } from "@testing-library/react";
import { BottomBar } from "./BottomBar";

describe("BottomBar", () => {
  it("lists the scenes with About last", () => {
    global.IntersectionObserver = class {
      observe = jest.fn();
      unobserve = jest.fn();
      disconnect = jest.fn();
    } as unknown as typeof IntersectionObserver;
    render(<BottomBar />);
    const links = within(
      screen.getByRole("navigation", { name: "Main navigation" }),
    ).getAllByRole("link");

    expect(links.map((link) => link.textContent)).toEqual([
      "Home",
      "Shows",
      "Music",
      "Gallery",
      "HQ",
      "About",
    ]);
    expect(links[0]).toHaveAttribute("aria-current", "true");
  });
});
