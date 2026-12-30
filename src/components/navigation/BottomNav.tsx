"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment } from "react";
import type { BottomNavProps } from "~/lib/types";
import { SECTIONS } from "~/lib/types";
import NavItem from "./NavItem";

/**
 * Fixed bottom navigation bar with section links
 * Highlights active section and provides smooth scroll navigation
 * Feature: website-modernization, persistent-navigation-breadcrumbs
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7, 1.3, 1.4, 6.1, 6.2, 6.3
 */
export default function BottomNav({
  activeSection,
  onNavigate,
}: BottomNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === "/";
  const isGallery = pathname === "/gallery";

  const handleNavigate = (sectionId: string) => {
    if (isHomePage) {
      // On home page: use existing scroll behavior
      onNavigate(sectionId as any);
    } else {
      // On nested page: navigate to home with section anchor
      router.push(`/#${sectionId}`);
    }
  };

  // A page of its own, not a home page section, so a link
  const galleryLink = (
    <Link
      href="/gallery"
      aria-label="Gallery page"
      aria-current={isGallery ? "page" : undefined}
      className={`flex min-h-[44px] min-w-[44px] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-3 py-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-black ${
        isGallery
          ? "bg-amber-400 text-black"
          : "bg-transparent text-white hover:bg-white/10"
      }`}
    >
      <span
        className={`icon-container relative block h-8 w-8 ${isGallery ? "active" : ""}`}
        aria-hidden="true"
      >
        <span className="icon-gallery" />
      </span>
      <span className="text-xs font-bold">Gallery</span>
    </Link>
  );

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-black/95 backdrop-blur-sm"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-4xl items-center justify-around gap-2 px-4 py-3">
        {SECTIONS.map((section) => {
          // Map section IDs to icon types
          const iconType = section.id === "home" ? "home" : section.id;

          return (
            <Fragment key={section.id}>
              {/* About is always the last item */}
              {section.id === "about" && galleryLink}
              <NavItem
                section={section}
                isActive={!isGallery && activeSection === section.id}
                onClick={() => handleNavigate(section.id)}
                iconType={iconType as "home" | "music" | "shows" | "about"}
              />
            </Fragment>
          );
        })}
      </div>
    </nav>
  );
}
