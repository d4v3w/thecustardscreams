"use client";

import { useState, type ReactNode } from "react";

/**
 * A third-party player that is fetched only when asked for. Closing the detail
 * view removes it, so nothing plays on in the background.
 */
export function Player({
  src,
  title,
  className,
  children,
}: {
  src: string;
  title: string;
  className: string;
  /** What the play button shows. */
  children: ReactNode;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={className}>
      {playing ? (
        <iframe
          // Focus went with the button; put it on what replaced it.
          ref={(frame) => frame?.focus()}
          src={src}
          title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)}>
          {children}
        </button>
      )}
    </div>
  );
}
