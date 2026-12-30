/**
 * Enhanced GDPR-compliant cookie consent banner
 * Displays on first visit with equal prominence for accept/reject
 * Feature: gdpr-cookie-compliance-enhancement
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 7.1, 7.3, 7.5
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useCookieConsent } from "~/hooks/useCookieConsent";

/**
 * Cookie Consent Banner Component
 * Shows three equally prominent options: Accept All, Reject All, Manage Preferences
 */
export function CookieConsentBanner() {
  const { acceptAll, rejectAll, openModal } = useCookieConsent();
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  // It steps aside while the privacy policy is read. At every other address it
  // is shown again, so it is above a detail view that opened since.
  useEffect(() => {
    if (pathname === "/privacy-policy") return;
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [pathname]);

  return (
    <dialog
      ref={ref}
      className="cookie-dialog cookie-banner"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-description"
      // A choice is needed, so Escape does not close it.
      closedby="none"
      onCancel={(event) => event.preventDefault()}
    >
        <div className="mx-auto max-w-4xl p-4 md:p-6">
          <h2
            id="cookie-consent-title"
            className="mb-2 text-lg font-bold text-amber-400"
          >
            Cookie Consent
          </h2>
          
          <p
            id="cookie-consent-description"
            className="mb-4 text-sm text-white md:text-base"
          >
            We use cookies to analyze site traffic and improve your experience.
            You can choose to accept or decline non-essential cookies. The site
            will function fully regardless of your choice.
          </p>

          {/* Cookie Categories Summary */}
          <div className="mb-4 space-y-2 text-sm text-white/80">
            <p>
              <strong className="text-white">Essential:</strong> Required for
              the website to function (always enabled)
            </p>
            <p>
              <strong className="text-white">Analytics:</strong> Google
              Analytics to measure website traffic
            </p>
            <p>
              <strong className="text-white">Marketing:</strong> Bandsintown
              widget to display upcoming shows
            </p>
          </div>

          {/* Privacy Policy Link */}
          <p className="mb-4 text-sm text-white/80">
            For more information, see our{" "}
            <Link
              href="/privacy-policy"
              scroll={false}
              data-opens
              className="text-amber-400 underline hover:text-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-black"
            >
              Privacy Policy
            </Link>
            .
          </p>

          {/* Action Buttons - Equal Prominence */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={acceptAll}
              className="flex-1 rounded-lg bg-amber-400 px-6 py-3 font-bold text-black transition-colors hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-black"
              aria-label="Accept all cookies including analytics and marketing"
            >
              Accept All
            </button>
            
            <button
              onClick={rejectAll}
              className="flex-1 rounded-lg border-2 border-white/40 bg-transparent px-6 py-3 font-bold text-white transition-colors hover:border-white/60 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black"
              aria-label="Reject all non-essential cookies"
            >
              Reject All
            </button>
            
            <button
              onClick={openModal}
              className="flex-1 rounded-lg border-2 border-amber-400/40 bg-transparent px-6 py-3 font-bold text-amber-400 transition-colors hover:border-amber-400/60 hover:bg-amber-400/10 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-black"
              aria-label="Open preferences to customize cookie settings"
            >
              Manage Preferences
            </button>
          </div>
        </div>
    </dialog>
  );
}
