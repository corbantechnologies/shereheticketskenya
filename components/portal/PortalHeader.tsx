"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ExternalLink, LogOut } from "lucide-react";
import { useFetchAccount } from "@/hooks/accounts/actions";
import CompanySwitcher from "./CompanySwitcher";

/** The portal's top bar: logo, menu buttons and organization switcher on the left; public page link and account on the right. */
export default function PortalHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-stone-200 bg-white px-3 sm:px-4 print:hidden">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <Link href="/organizer/dashboard" aria-label="Sherehe portal home" className="flex shrink-0 items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-700 text-sm font-bold text-white">S</span>
          <span className="text-base font-semibold tracking-tight text-stone-900 max-sm:hidden">Sherehe</span>
        </Link>
        {children}
        <div className="hidden sm:block">
          <CompanySwitcher variant="pill" />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Link
          href="/events"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-stone-600 hover:bg-stone-100 max-md:hidden"
        >
          Public events <ExternalLink className="h-3.5 w-3.5 text-stone-400" />
        </Link>
        <UserMenu />
      </div>
    </header>
  );
}

function UserMenu() {
  const { data: account } = useFetchAccount();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initials = `${account?.first_name?.[0] ?? ""}${account?.last_name?.[0] ?? ""}` || "?";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Your account"
        aria-expanded={open}
        className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand-50 text-xs font-semibold text-brand-700 ring-1 ring-stone-200 hover:ring-stone-300"
      >
        {account?.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={account.avatar} alt="" className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-50 w-64 rounded-lg border border-stone-200 bg-white p-1 shadow-lg">
          <div className="border-b border-stone-100 px-3 py-2.5">
            <p className="truncate text-sm font-medium text-stone-900">
              {account?.first_name} {account?.last_name}
            </p>
            <p className="truncate text-xs text-stone-500">{account?.email}</p>
            <span
              className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                account?.is_premium ? "bg-amber-100 text-amber-800" : "bg-stone-100 text-stone-600"
              }`}
            >
              {account?.is_premium ? "Pro plan" : "Free plan"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="mt-1 flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-100"
          >
            <LogOut className="h-4 w-4 text-stone-500" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
