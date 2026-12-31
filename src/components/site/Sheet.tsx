"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { SceneId } from "~/lib/scenes";
import { arriveAt, getOpener } from "./opener";

interface SheetProps {
  label: string;
  /** The scene this belongs to: where a shared link lands once it is closed. */
  scene: SceneId;
  /** The look: one per topic. */
  look:
    | "song"
    | "record"
    | "picture"
    | "video"
    | "press"
    | "dates"
    | "text";
  children: ReactNode;
}

const outside = ({ clientX: x, clientY: y, currentTarget }: MouseEvent) => {
  const box = currentTarget.getBoundingClientRect();
  return x < box.left || x > box.right || y < box.top || y > box.bottom;
};

/**
 * A detail view: a native modal dialog that has its own address. The scenes stay
 * mounted underneath, so Back closes it and the page is exactly where it was.
 */
export function Sheet({ label, scene, look, children }: SheetProps) {
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  const leaving = useRef(false);
  const pressedOutside = useRef(false);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    arriveAt(scene);
    // Rendered open, so the content is there without script. Make it modal.
    dialog.removeAttribute("open");
    leaving.current = false;
    const link = document.activeElement;
    dialog.showModal();
    const from = getOpener();
    if (from) {
      dialog.style.transformOrigin = `${from.x - dialog.offsetLeft}px ${from.y - dialog.offsetTop}px`;
    }
    return () => {
      leaving.current = true; // closed by the address, not by the visitor
      dialog.close(); // gives focus back to the link
      // Going back to an address with a # can take it away again, on the first
      // visit to it. Put it back once the browser has finished.
      setTimeout(() => {
        if (link instanceof HTMLAnchorElement && document.activeElement === document.body) {
          link.focus({ preventScroll: true });
        }
      });
    };
  }, [scene]);

  // The next song or picture replaces this one in the same dialog.
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [pathname]);

  const onClose = async () => {
    const dialog = ref.current;
    // The event is queued, so the dialog may have been opened again by now.
    if (!dialog || dialog.open || leaving.current) return;
    leaving.current = true;
    await Promise.allSettled(dialog.getAnimations().map((a) => a.finished));
    if (getOpener()) router.back();
    else router.replace(`/#${scene}`);
  };

  return (
    <dialog
      ref={ref}
      open
      aria-label={label}
      className="tcs-sheet"
      data-look={look}
      onClose={onClose}
      onPointerDown={(event) => {
        pressedOutside.current = outside(event);
      }}
      onClick={(event) => {
        // Pressed and released on the backdrop: dragging out of the text is not
        // a close, and neither is a keyboard click, which reports 0,0.
        const { target, currentTarget, clientX, clientY } = event;
        const pressed = pressedOutside.current;
        pressedOutside.current = false;
        if (target !== currentTarget || !(clientX || clientY)) return;
        if (pressed && outside(event)) currentTarget.close();
      }}
    >
      <form method="dialog" className="tcs-close">
        <button>
          Close <span aria-hidden="true">✕</span>
        </button>
      </form>
      {children}
    </dialog>
  );
}
