"use client";

import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { scenes } from "~/lib/scenes";
import { Rubber } from "./Rubber";

const LOOKS = [
  { id: "now", name: "Today" },
  { id: "rubber", name: "1 Rubber" },
  { id: "glug", name: "2 Glug" },
  { id: "flood", name: "3 Flood" },
] as const;
type Look = (typeof LOOKS)[number]["id"];

/** The same conditions as the motion block in site.css. */
const MOTION = "(prefers-reduced-motion: no-preference) and (min-height: 41rem)";

/** Every scene but the first: the ones that arrive over another. */
const arriving = scenes.slice(1).map(({ id }) => id);

// The choice lives in the address, so that a look can be shared and survives a
// detail view being opened and closed.
const CHANGED = "custard-look";
const readLook = (): Look => {
  const asked = new URLSearchParams(location.search).get("look");
  return LOOKS.find(({ id }) => id === asked)?.id ?? "glug";
};
const subscribeLook = (tell: () => void) => {
  addEventListener(CHANGED, tell);
  return () => removeEventListener(CHANGED, tell);
};
const chooseLook = (look: Look) => {
  const url = new URL(location.href);
  url.searchParams.set("look", look);
  history.replaceState(history.state, "", url);
  dispatchEvent(new Event(CHANGED));
};

const readMotion = () =>
  matchMedia(MOTION).matches && CSS.supports("animation-timeline: view()");
const subscribeMotion = (tell: () => void) => {
  const query = matchMedia(MOTION);
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
};

export function Options() {
  const look = useSyncExternalStore<Look | null>(subscribeLook, readLook, () => null);
  const moving = useSyncExternalStore(subscribeMotion, readMotion, () => false);
  const [gpu, setGpu] = useState({ note: "", failed: false });

  const wantsGpu = look === "glug" || look === "flood";
  const shown = moving && look ? (wantsGpu && gpu.failed ? "rubber" : look) : null;

  useLayoutEffect(() => {
    if (!shown) return;
    const root = document.documentElement;
    root.dataset.custard = shown;
    return () => {
      delete root.dataset.custard;
    };
  }, [shown]);

  useEffect(() => {
    if (shown !== "glug" && shown !== "flood") return;
    let stop: (() => void) | undefined;
    let gone = false;
    const fail = (why: string) => setGpu({ note: why, failed: true });
    // Its own chunk, so the CSS option never pays for it.
    import("./gl").then(
      ({ pour }) => {
        if (gone) return;
        stop = pour(shown, arriving, (note) => setGpu({ note, failed: false }), fail);
      },
      () => fail("The WebGL code did not load"),
    );
    return () => {
      gone = true;
      stop?.();
    };
  }, [shown]);

  // The bottom bar's links go to "/", which would leave this page.
  useEffect(() => {
    const stay = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="/#"]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      document.getElementById(link.hash.slice(1))?.scrollIntoView();
    };
    document.addEventListener("click", stay, true);
    return () => document.removeEventListener("click", stay, true);
  }, []);

  if (!look) return null;

  let note = "What the site does now";
  if (!moving) note = "Still page: less motion asked for, a short screen, or an older browser";
  else if (wantsGpu) note = gpu.failed ? `${gpu.note}, so this is option 1` : gpu.note;
  else if (look === "rubber") note = "CSS and SVG only";

  return (
    <>
      <fieldset className="opt">
        <legend>Custard</legend>
        {LOOKS.map(({ id, name }) => (
          <label key={id}>
            <input
              type="radio"
              name="look"
              value={id}
              checked={id === look}
              onChange={() => {
                setGpu({ note: "", failed: false });
                chooseLook(id);
              }}
            />
            {name}
          </label>
        ))}
        <p role="status">{note}</p>
      </fieldset>
      {shown === "rubber" &&
        arriving.map((id) => {
          const scene = document.getElementById(id);
          return scene && createPortal(<Rubber />, scene, id);
        })}
    </>
  );
}
