import { render, screen, within } from "@testing-library/react";
import Title from "../Title";
import BottomNav from "./BottomNav";

jest.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: jest.fn() }),
}));

const lastItem = (nav: HTMLElement) =>
  [...nav.querySelectorAll("a, button")].at(-1)!;

describe("navigation order", () => {
  it("keeps About last in the bottom bar, with Gallery before it", () => {
    render(<BottomNav activeSection="home" onNavigate={jest.fn()} />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const about = within(nav).getByRole("button", { name: /^About/ });

    expect(lastItem(nav)).toBe(about);
    expect(about.previousElementSibling).toBe(
      within(nav).getByRole("link", { name: "Gallery page" }),
    );
  });

  it("keeps About last in the header links", () => {
    render(<Title />);

    expect(lastItem(screen.getByRole("navigation"))).toHaveTextContent("About");
  });
});
