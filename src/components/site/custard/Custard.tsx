"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { scenes } from "~/lib/scenes";
import { Rubber } from "./Rubber";

/** The conditions of the scroll-driven styles in site.css, without the height. */
const MOTION = "(prefers-reduced-motion: no-preference)";
const SCROLL_DRIVEN =
  "(animation-timeline: view()) and (animation-range: entry 0% exit 0%)";

const ids = scenes.map(({ id }) => id);

const readMotion = () =>
  matchMedia(MOTION).matches && CSS.supports(SCROLL_DRIVEN);
const subscribeMotion = (tell: () => void) => {
  const query = matchMedia(MOTION);
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
};

/**
 * The custard that runs off the top of each scene as it arrives. Drawn by the
 * GPU (glug.ts), or from CSS and SVG where that cannot be done. With less motion
 * asked for, no scroll-driven animation or no script, there is none.
 */
export function Custard() {
  const moving = useSyncExternalStore(subscribeMotion, readMotion, () => false);
  const [noGpu, setNoGpu] = useState(false);

  useEffect(() => {
    if (!moving || noGpu) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const fail = () => setNoGpu(true);
    // Its own chunk: the still page never downloads it.
    import("./glug").then(({ pour }) => {
      if (!gone) stop = pour(ids, fail);
    }, fail);
    return () => {
      gone = true;
      stop?.();
    };
  }, [moving, noGpu]);

  if (!moving || !noGpu) return null;
  return ids.map((id) => {
    const scene = document.getElementById(id);
    return scene && createPortal(<Rubber />, scene, id);
  });
}
