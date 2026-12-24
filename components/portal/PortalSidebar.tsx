"use client";

import React from "react";
import Link from "next/link";
import clsx from "clsx";
import { useParams, usePathname } from "next/navigation";
import {
  Building2,
  Calendar,
  Globe,
  Layers,
  LayoutDashboard,
  PlusCircle,
  QrCode,
  ShieldCheck,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import { useFetchAccount } from "@/hooks/accounts/actions";
import CompanySwitcher from "./CompanySwitcher";

type NavItem = { href: string; label: string; icon: LucideIcon };

export default function PortalSidebar({ onNavigate, mobile = false }: { onNavigate?: () => void; mobile?: boolean }) {
  const pathname = usePathname();
  const params = useParams();
  const { data: account } = useFetchAccount();

  const companies = account?.companies || [];
  const companyRef = (params?.reference as string) || companies[0]?.reference;
  const eventCode = params?.event_code as string | undefined;
  const isStaff = account?.is_superuser || account?.is_staff;

  const sections: { section: string | null; items: NavItem[] }[] = [
    { section: null, items: [{ href: "/organizer/dashboard", label: "Overview", icon: LayoutDashboard }] },
  ];
  if (companyRef) {
    const base = `/company/${companyRef}`;
    sections.push({
      section: "Organization",
      items: [
        { href: `${base}/events`, label: "Events", icon: Calendar },
        { href: `${base}/events/create`, label: "Create event", icon: PlusCircle },
        { href: `${base}/tickets`, label: "Tickets and attendees", icon: Ticket },
        { href: `${base}/scan`, label: "Gate check-in", icon: QrCode },
        { href: base, label: "Organization profile", icon: Building2 },
      ],
    });
    if (eventCode) {
      sections.push({
        section: "This event",
        items: [
          { href: `${base}/events/${eventCode}`, label: "Event overview", icon: Layers },
          { href: `${base}/events/${eventCode}/scan`, label: "Scan tickets", icon: QrCode },
        ],
      });
    }
  }
  if (isStaff) {
    sections.push({
      section: "Sherehe admin",
      items: [
        { href: "/admin/dashboard", label: "Admin overview", icon: ShieldCheck },
        { href: "/admin/events", label: "All events", icon: Globe },
      ],
    });
  }

  // Only one item lights up: the most specific match (Create event, not Events as well).
  const all = sections.flatMap((s) => s.items.map((i) => i.href));
  const activeHref = all
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <nav className="space-y-3 p-3">
      {mobile && (
        <div className="pb-1">
          <CompanySwitcher variant="block" />
        </div>
      )}
      {sections.map((section) => (
        <div key={section.section ?? "main"} className="space-y-0.5">
          {section.section && (
            <p className="px-3 pb-1 text-xs font-medium uppercase tracking-wide text-stone-400">
              {section.section}
              {section.section === "This event" && eventCode && (
                <span className="ml-1.5 font-mono normal-case tracking-normal text-stone-400">{eventCode}</span>
              )}
            </p>
          )}
          {section.items.map(({ href, label, icon: Icon }) => {
            const active = href === activeHref;
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm",
                  active ? "bg-brand-50 font-medium text-brand-700" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1 truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
