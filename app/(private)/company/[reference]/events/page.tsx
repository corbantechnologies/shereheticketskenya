/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { useFetchCompany } from "@/hooks/company/actions";
import { DashboardSkeleton } from "@/components/general/LoadingComponents";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Calendar,
  Search,
  MapPin,
  Ticket,
  QrCode,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Building2,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function CompanyEventsPage() {
  const router = useRouter();
  const { reference } = useParams<{ reference: string }>();
  const {
    isLoading,
    data: company,
    refetch: refetchCompany,
  } = useFetchCompany(reference);

  const [activeTab, setActiveTab] = useState<"all" | "published" | "draft">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const events = company?.company_events || [];
  const now = new Date();
  const totalEvents = events.length;
  const liveEvents = events.filter((e: any) => !e.is_closed && e.is_published).length;
  const closedEvents = events.filter((e: any) => e.is_closed).length;

  const filteredEvents = useMemo(() => {
    return events.filter((e: any) => {
      // Tab filter
      if (activeTab === "published" && (e.is_closed || !e.is_published)) return false;
      if (activeTab === "draft" && (!e.is_closed && e.is_published)) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          e.name?.toLowerCase().includes(q) ||
          e.event_code?.toLowerCase().includes(q) ||
          e.venue?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, activeTab, searchQuery]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-sm text-stone-500">Organization not found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-stone-900">Events Hub</h1>
            <Badge className="bg-stone-100 border-stone-200 text-stone-700 text-xs">
              {company.name}
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Produce, monitor, scan gate tickets, and track sales performance for your live events.
          </p>
        </div>

        <Button
          onClick={() => router.push(`/company/${reference}/events/create`)}
          className="h-10 bg-brand-700 hover:bg-brand-600 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Create New Event</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-white border-stone-200 text-stone-900 shadow-sm rounded-lg">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-500 font-medium">Total Productions</p>
              <p className="text-2xl font-semibold text-stone-900 mt-1">{totalEvents}</p>
              <p className="text-[11px] text-stone-400 mt-0.5">Under {company.name}</p>
            </div>
            <div className="p-3 rounded-lg bg-brand-50 text-brand-700 border border-brand-100">
              <Calendar className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-stone-200 text-stone-900 shadow-sm rounded-lg">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-500 font-medium">Live on Marketplace</p>
              <p className="text-2xl font-semibold text-emerald-600 mt-1">{liveEvents}</p>
              <p className="text-[11px] text-stone-400 mt-0.5">Actively selling tickets</p>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
              <TrendingUp className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-stone-200 text-stone-900 shadow-sm rounded-lg">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-500 font-medium">Closed / Past Events</p>
              <p className="text-2xl font-semibold text-stone-700 mt-1">{closedEvents}</p>
              <p className="text-[11px] text-stone-400 mt-0.5">Archived or completed</p>
            </div>
            <div className="p-3 rounded-lg bg-stone-100 text-stone-500 border border-stone-200">
              <Building2 className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Toolbar: Filter Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-lg border border-stone-200 shadow-sm">
        <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === "all"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            All ({totalEvents})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("published")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === "published"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-stone-600 hover:text-white"
            }`}
          >
            Live ({liveEvents})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("draft")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === "draft"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Draft ({events.filter((e: any) => !e.is_closed && !e.is_published).length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("draft")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === "draft"
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Closed ({closedEvents})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <Input
            placeholder="Search event name, venue, code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-xs bg-stone-50 border-stone-200 text-stone-900 rounded-lg focus:bg-white focus:border-brand-700"
          />
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEvents.map((event: any) => {
            const isClosed = event.is_closed;
            const isPublished = event.is_published;
            const tiers = event.ticket_types || [];

            return (
              <Card
                key={event.reference || event.event_code}
                className="py-0 gap-0 bg-white border-stone-200 text-stone-900 shadow-sm rounded-lg overflow-hidden hover:border-brand-100 hover:shadow-sm transition flex flex-col justify-between group"
              >
                <div>
                  {/* Event Thumbnail */}
                  <div className="h-44 w-full bg-stone-100 relative overflow-hidden">
                    {event.image ? (
                      <img
                        src={event.image}
                        alt={event.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-stone-400 bg-stone-100">
                        <Calendar className="w-10 h-10" />
                      </div>
                    )}

                    <div className="absolute top-3 right-3 flex gap-1.5">
                      <Badge
                        className={`text-[10px] font-bold ${
                          isClosed
                            ? "bg-stone-200 text-stone-700"
                            : isPublished
                            ? "bg-emerald-500 text-white"
                            : "bg-amber-500 text-white"
                        }`}
                      >
                        {isClosed ? "CLOSED" : isPublished ? "LIVE" : "DRAFT"}
                      </Badge>
                    </div>

                    <div className="absolute bottom-2.5 left-3">
                      <Badge className="bg-white/90 border border-stone-200 text-stone-800 text-[10px] font-mono shadow-sm">
                        {event.event_code}
                      </Badge>
                    </div>
                  </div>

                  {/* Event Content Details */}
                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-semibold text-stone-900 text-base line-clamp-1 group-hover:text-brand-700 transition">
                      {event.name}
                    </h3>

                    <div className="text-xs text-stone-500 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                        <span>
                          {event.start_date
                            ? format(new Date(event.start_date), "dd MMM yyyy")
                            : "Date TBA"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="line-clamp-1">{event.venue || "Venue TBA"}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Ticket className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                        <span>{tiers.length} Ticket Tiers configured</span>
                      </div>
                    </div>
                  </CardContent>
                </div>

                {/* Card Action Footer */}
                <div className="p-3 bg-stone-50 border-t border-stone-100 flex items-center justify-between gap-2">
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="text-xs text-stone-400 hover:text-stone-900 p-0 h-auto"
                  >
                    <Link href={`/events/${event.event_code}`} target="_blank">
                      <span>Public</span>
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </Link>
                  </Button>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        router.push(`/company/${reference}/events/${event.event_code}/scan`)
                      }
                      title="Gate Scanner"
                      className="h-8 text-xs border-stone-300 bg-white text-stone-800 hover:bg-stone-50 px-2"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                    </Button>

                    <Button
                      size="sm"
                      onClick={() =>
                        router.push(`/company/${reference}/events/${event.event_code}`)
                      }
                      className="h-8 text-xs hover: hover: text-stone-900 font-bold rounded-lg shadow-sm"
                    >
                      <span>Command Center</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="bg-white border-stone-200 text-stone-900 shadow-sm rounded-lg p-12 text-center space-y-3">
          <Calendar className="w-12 h-12 text-stone-600 mx-auto" />
          <p className="text-base font-bold text-stone-900">No matching events found</p>
          <p className="text-xs text-stone-400 max-w-sm mx-auto">
            {searchQuery
              ? `No events matching "${searchQuery}" in this view.`
              : "You haven't created any events under this filter yet."}
          </p>
          <Button
            onClick={() => router.push(`/company/${reference}/events/create`)}
            className="bg-brand-700 hover:bg-brand-600 text-white text-xs h-9 font-semibold"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Create Event
          </Button>
        </Card>
      )}
    </div>
  );
}