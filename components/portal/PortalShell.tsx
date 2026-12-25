"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ExternalLink, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import PortalSidebar from "./PortalSidebar";
import PortalHeader from "./PortalHeader";

// Hiding the sidebar on wider screens is remembered in this browser.
const SIDEBAR_KEY = "sherehe.sidebar-hidden";
const listeners = new Set<() => void>();
function readHidden() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === "1";
  } catch {
    return false;
  }
}
function setHidden(hidden: boolean) {
  try {
    localStorage.setItem(SIDEBAR_KEY, hidden ? "1" : "0");
  } catch {
    /* private window: just for now */
  }
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export default function PortalShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const sidebarHidden = useSyncExternalStore(subscribe, readHidden, () => false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-portal text-stone-900">
      <PortalHeader>
        <button
          type="button"
          className="rounded p-1.5 text-stone-600 hover:bg-stone-100 md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <button
          type="button"
          className="hidden rounded p-1.5 text-stone-600 hover:bg-stone-100 md:inline-flex"
          onClick={() => setHidden(!sidebarHidden)}
          aria-label={sidebarHidden ? "Show the menu" : "Hide the menu"}
          title={sidebarHidden ? "Show the menu" : "Hide the menu"}
          aria-expanded={!sidebarHidden}
        >
          {sidebarHidden ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
        </button>
      </PortalHeader>

      <div className="flex">
        {!sidebarHidden && (
          <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 overflow-y-auto border-r border-stone-200 bg-white md:block print:hidden">
            <PortalSidebar onNavigate={() => setMenuOpen(false)} />
          </aside>
        )}
        {menuOpen && (
          <div className="fixed inset-0 top-14 z-40 md:hidden">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-stone-900/30"
              onClick={() => setMenuOpen(false)}
            />
            <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-stone-200 bg-white shadow-xl">
              <PortalSidebar onNavigate={() => setMenuOpen(false)} mobile />
              <Link
                href="/events"
                target="_blank"
                className="mx-3 mb-4 mt-auto flex items-center gap-2 rounded-md px-3 py-2 text-sm text-stone-600 hover:bg-stone-100"
              >
                <ExternalLink className="h-4 w-4" /> Public events page
              </Link>
            </aside>
          </div>
        )}
        <main className="min-w-0 flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-8 print:p-0">{children}</main>
      </div>
    </div>
  );
}
