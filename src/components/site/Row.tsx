"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A list that scrolls sideways inside the page. It is complete without the
 * buttons: they show only when there is more than fits.
 */
export function Row({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const start = el.scrollLeft < 8;
      const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      setEdge((was) =>
        was.start === start && was.end === end ? was : { start, end },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, []);

  const page = (direction: 1 | -1) => {
    const el = list.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.8 });
  };

  return (
    <div className={`tcs-row ${className}`}>
      <ul ref={list} aria-label={label}>
        {children}
      </ul>
      {!(edge.start && edge.end) && (
        <div className="tcs-row-buttons">
          {/* aria-disabled, not disabled: that would drop keyboard focus at the end */}
          <button
            type="button"
            aria-label={`Previous: ${label}`}
            aria-disabled={edge.start}
            onClick={() => page(-1)}
          >
            ←
          </button>
          <button
            type="button"
            aria-label={`Next: ${label}`}
            aria-disabled={edge.end}
            onClick={() => page(1)}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
