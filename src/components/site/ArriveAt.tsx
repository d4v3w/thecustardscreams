"use client";

import { useLayoutEffect } from "react";
import type { SceneId } from "~/lib/scenes";
import { arriveAt } from "./opener";

/** A page whose content is a scene of the site: go to it. */
export function ArriveAt({ scene }: { scene: SceneId }) {
  useLayoutEffect(() => arriveAt(scene), [scene]);
  return null;
}
