import type { ReactNode } from "react";
import type { SceneId } from "~/lib/scenes";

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
