/**
 * Bandsintown Widget Component
 * Lazy-loaded component that renders the Bandsintown widget
 * Only loaded when user has granted marketing consent
 * Feature: gdpr-cookie-compliance-enhancement
 */

"use client";

import { useEffect } from "react";

interface BandsintownWidgetProps {
  artistId: string;
}

/**
 * Bandsintown widget component
 * Loads third-party script and renders widget anchor
 */
export default function BandsintownWidget({ artistId }: BandsintownWidgetProps) {
  useEffect(() => {
    loadBandsintownScript();

    // Cleanup on unmount
    return () => {
      removeBandsintownScript();
    };
  }, []);

  return (
    <a
      className="bit-widget-initializer"
      data-artist-name={artistId}
      data-events-to-display=""
      data-background-color="#000000"
      data-separator-color="rgba(251,191,36,0.4)"
      data-text-color="#f4ecd8"
      data-font="var(--font-geist-sans), Arial, sans-serif"
      data-auto-style="true"
      data-button-label-capitalization="uppercase"
      data-header-capitalization="uppercase"
      data-location-capitalization="uppercase"
      data-venue-capitalization="uppercase"
      data-display-local-dates="true"
      data-local-dates-position="tab"
      data-display-past-dates="true"
      data-display-details="false"
      data-display-lineup="false"
      data-display-start-time="false"
      data-social-share-icon="false"
      data-display-limit="all"
      data-date-format="MMM. D, YYYY"
      data-date-orientation="horizontal"
      data-date-border-color="#fbbf24"
      data-date-border-width="1px"
      data-date-capitalization="capitalize"
      data-date-border-radius="0px"
      data-event-ticket-cta-size="medium"
      data-event-custom-ticket-text=""
      data-event-ticket-text="TICKETS"
      data-event-ticket-icon="false"
      data-event-ticket-cta-text-color="#000000"
      data-event-ticket-cta-bg-color="#fbbf24"
      data-event-ticket-cta-border-color="#fbbf24"
      data-event-ticket-cta-border-width="0px"
      data-event-ticket-cta-border-radius="0px"
      data-sold-out-button-text-color="rgba(255,255,255,1)"
      data-sold-out-button-background-color="rgba(74,74,74,1)"
      data-sold-out-button-border-color="rgba(74,74,74,1)"
      data-sold-out-button-clickable="true"
      data-event-rsvp-position="left"
      data-event-rsvp-cta-size="medium"
      data-event-rsvp-only-show-icon="false"
      data-event-rsvp-text="RSVP"
      data-event-rsvp-icon="false"
      data-event-rsvp-cta-text-color="#000000"
      data-event-rsvp-cta-bg-color="#f4ecd8"
      data-event-rsvp-cta-border-color="#f4ecd8"
      data-event-rsvp-cta-border-width="0px"
      data-event-rsvp-cta-border-radius="0px"
      data-follow-section-position="top"
      data-follow-section-alignment="center"
      data-follow-section-header-text="Get updates on new shows, new music, and more"
      data-follow-section-cta-size="medium"
      data-follow-section-cta-text="FOLLOW"
      data-follow-section-cta-icon="false"
      data-follow-section-cta-text-color="#000000"
      data-follow-section-cta-bg-color="#fbbf24"
      data-follow-section-cta-border-color="#fbbf24"
      data-follow-section-cta-border-width="0px"
      data-follow-section-cta-border-radius="0px"
      data-play-my-city-position="bottom"
      data-play-my-city-alignment="center"
      data-play-my-city-header-text="Don't see a show near you?"
      data-play-my-city-cta-size="medium"
      data-play-my-city-cta-text="REQUEST A SHOW"
      data-play-my-city-cta-icon="false"
      data-play-my-city-cta-text-color="#000000"
      data-play-my-city-cta-bg-color="#fbbf24"
      data-play-my-city-cta-border-color="#fbbf24"
      data-play-my-city-cta-border-width="0px"
      data-play-my-city-cta-border-radius="0px"
      data-optin-font=""
      data-optin-text-color=""
      data-optin-bg-color=""
      data-optin-cta-text-color=""
      data-optin-cta-bg-color=""
      data-optin-cta-border-width=""
      data-optin-cta-border-radius=""
      data-optin-cta-border-color=""
      data-language="en"
      data-layout-breakpoint="900"
      data-app-id="9e137db868386b2ef5a78258f5fdbbb8"
      data-affil-code=""
      data-bit-logo-position="bottomRight"
      data-bit-logo-color="#fbbf24"
    ></a>
  );
}

/**
 * Load Bandsintown widget script
 */
function loadBandsintownScript() {
  if (typeof window === "undefined") {
    return;
  }

  // Check if script already loaded
  if (document.getElementById("bandsintown-script")) {
    return;
  }

  try {
    const script = document.createElement("script");
    script.src = "https://widgetv3.bandsintown.com/main.min.js";
    script.defer = true;
    script.id = "bandsintown-script";

    script.onerror = (error) => {
      console.error("Failed to load Bandsintown widget:", error);
    };

    document.body.appendChild(script);
  } catch (error) {
    console.error("Error loading Bandsintown widget:", error);
  }
}

/**
 * Remove Bandsintown widget script
 */
function removeBandsintownScript() {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const script = document.getElementById("bandsintown-script");
    if (script && script.parentNode) {
      script.parentNode.removeChild(script);
    }
  } catch (error) {
    console.error("Error removing Bandsintown widget:", error);
  }
}
