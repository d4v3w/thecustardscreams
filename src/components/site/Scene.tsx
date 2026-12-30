import type { ReactNode } from "react";
import type { SceneId } from "~/lib/scenes";

const DRIPS = [
  [40, 34, 150],
  [120, 22, 70],
  [215, 46, 235],
  [330, 26, 105],
  [430, 38, 180],
  [545, 24, 60],
  [640, 50, 280],
  [765, 28, 120],
  [860, 40, 205],
  [980, 22, 80],
  [1075, 44, 250],
  [1165, 24, 110],
] as const;

/** Custard running off the top edge: [centre, width, length] for each drip. */
const custard = `M0 0H1200V30${[...DRIPS]
  .reverse()
  .map(([x, w, l]) => {
    const r = w / 2;
    return `H${x + r + 14}q-14 0-14 14V${l}a${r} ${r} 0 0 1-${w} 0V44q0-14-14-14`;
  })
  .join("")}H0Z`;

/**
 * One full-screen scene: a far layer, the heading in its fixed place, and the
 * content. The section is taller than the screen and its stage is pinned, which
 * gives the motion in site.css some scroll to run over.
 */
export function Scene({
  id,
  title,
  far,
  children,
}: {
  id: SceneId;
  title: ReactNode;
  far: ReactNode;
  children: ReactNode;
}) {
  const Heading = id === "home" ? "h1" : "h2";
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="tcs-scene"
      data-pinned
    >
      <div className="tcs-stage">
        <div className="tcs-far" aria-hidden="true">
          {far}
        </div>
        <Custard />
        <div className="tcs-front">
          <Heading id={`${id}-title`} className="tcs-title">
            {title}
          </Heading>
          {children}
        </div>
      </div>
    </section>
  );
}

export function Custard() {
  return (
    <svg
      className="tcs-custard"
      viewBox="0 0 1200 320"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={custard} />
    </svg>
  );
}
