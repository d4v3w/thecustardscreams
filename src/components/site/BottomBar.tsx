"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { scenes, type SceneId } from "~/lib/scenes";
import { rememberOpener } from "./opener";

/**
 * The bottom bar: ordinary links, so the browser does the scrolling and the
 * history. The script mostly reports: which scene is current, and where a detail
 * view was opened from. It moves the page in two cases only, both marked below.
 */
export function BottomBar() {
  const [current, setCurrent] = useState<SceneId>("home");

  useEffect(() => {
    const sections = scenes.flatMap(
      ({ id }) => document.getElementById(id) ?? [],
    );

    // Scenes overlap while one slides over another, so the later one wins.
    const crossing = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) crossing.add(entry.target);
          else crossing.delete(entry.target);
        }
        const top = sections.filter((section) => crossing.has(section)).at(-1);
        if (top) setCurrent(top.id as SceneId);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((section) => observer.observe(section));

    // A pinned scene counts as "in view" to the browser even when the next one
    // covers it, so tabbing back into it would leave focus hidden. Uncover it.
    const uncover = (event: FocusEvent) => {
      const target = event.target as Element;
      const section = target.closest<HTMLElement>("[data-pinned]");
      if (!section || !target.matches(":focus-visible")) return;
      const past = -section.getBoundingClientRect().top;
      if (past > window.innerHeight * 0.3 || past < -1) {
        section.scrollIntoView({ behavior: "instant" });
      }
    };

    document.addEventListener("focusin", uncover);
    document.addEventListener("click", rememberOpener, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", uncover);
      document.removeEventListener("click", rememberOpener, true);
    };
  }, []);

  const at = scenes.findIndex(({ id }) => id === current);

  return (
    <nav aria-label="Main navigation" className="tcs-nav">
      <ul style={{ "--at": at } as CSSProperties}>
        {scenes.map(({ id, label }) => (
          <li key={id}>
            <Link
              href={`/#${id}`}
              onClick={() => {
                // The router ignores a link to the address it is already at,
                // so a second tap after scrolling away would do nothing.
                if (location.pathname + location.hash === `/#${id}`) {
                  document.getElementById(id)?.scrollIntoView();
                }
              }}
              aria-current={id === current ? "true" : undefined}
            >
              <span
                aria-hidden="true"
                className={`icon-container ${id === "music" ? "icon-music" : ""} ${id === current ? "active" : ""}`}
              >
                {id === "music" ? (
                  <>
                    <span className="music-stem" />
                    <span className="music-head" />
                    <span className="music-flag" />
                  </>
                ) : (
                  <span className={`icon-${id}`} />
                )}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
