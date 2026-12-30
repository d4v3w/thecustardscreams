"use client";

import { useEffect, type RefObject } from "react";

/**
 * Show a dialog as a modal for as long as it is rendered. The browser keeps
 * focus inside it, puts it above whatever was opened before it, and gives focus
 * back when it closes.
 */
export function useModal(ref: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [ref]);
}
