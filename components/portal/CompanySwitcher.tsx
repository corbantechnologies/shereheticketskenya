/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState } from "react";
import { useParams, useRouter, usePathname } from "next/navigation";
import { useFetchAccount } from "@/hooks/accounts/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ChevronsUpDown,
  Check,
  Plus,
  Lock,
} from "lucide-react";
import Modal from "@/components/ui/modal";
import CreateCompany from "@/forms/company/CreateCompany";

interface CompanySwitcherProps {
  /** pill: a small box in the top bar; block: full width, for the phone menu. */
  variant?: "pill" | "block";
}

export default function CompanySwitcher({ variant = "pill" }: CompanySwitcherProps) {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const { data: account, refetch } = useFetchAccount();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const companies = account?.companies || [];
  const activeCompanyRef = (params?.reference as string) || companies[0]?.reference;
  const activeCompany = companies.find((c: any) => c.reference === activeCompanyRef) || companies[0];

  const handleSelectCompany = (companyRef: string) => {
    // If user is inside an event or subpage, route to the selected company's events hub
    router.push(`/company/${companyRef}/events`);
  };

  if (!activeCompany && companies.length === 0) {
    return (
      <>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className={`inline-flex items-center gap-1.5 rounded-md border border-dashed border-stone-300 px-2.5 py-1 text-sm text-stone-700 hover:bg-stone-50 ${variant === "block" ? "w-full justify-center py-2" : ""}`}
        >
          <Plus className="h-3.5 w-3.5" /> Create organization
        </button>
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create organization"
          description="Register a brand to organize events, sell tickets and receive M-Pesa payouts."
        >
          <div className="p-6">
            <CreateCompany refetch={refetch} closeDialog={() => setIsCreateModalOpen(false)} />
          </div>
        </Modal>
      </>
    );
  }

  return (
    <>
      <div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              title="Switch organization"
              className={
 variant === "block"
                  ? "flex w-full items-center justify-between gap-2 rounded-md border border-stone-200 px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-50"
                  : "flex min-w-0 items-center gap-1.5 rounded-md border border-stone-200 px-2.5 py-1 text-sm text-stone-700 hover:bg-stone-50"
              }
            >
              <Avatar className="h-5 w-5 shrink-0 rounded">
                <AvatarImage src={activeCompany?.logo || undefined} />
                <AvatarFallback className="rounded bg-brand-50 text-[10px] font-semibold text-brand-700">
                  {activeCompany?.name?.[0] || "S"}
                </AvatarFallback>
              </Avatar>
              <span className={`min-w-0 truncate ${variant === "block" ? "flex-1 font-medium" : "max-w-48"}`}>
                {activeCompany?.name || "Select organization"}
              </span>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-stone-400" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="start"
            sideOffset={6}
            className="w-64 bg-white border border-stone-200 text-stone-800 shadow-sm rounded-lg p-1.5"
          >
            <DropdownMenuLabel className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider px-2 py-1">
              Your organizations
            </DropdownMenuLabel>

            {companies.map((company: any) => {
              const isSelected = company.reference === activeCompany?.reference;
              return (
                <DropdownMenuItem
                  key={company.reference}
                  onClick={() => handleSelectCompany(company.reference)}
                  className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer hover:bg-stone-50 transition ${
                    isSelected ? "bg-brand-50 font-bold text-brand-700" : "text-stone-700"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar className="h-6 w-6 rounded-md shrink-0 border border-stone-200">
                      <AvatarImage src={company.logo || undefined} />
                      <AvatarFallback className="bg-stone-100 text-brand-700 text-[10px] font-bold">
                        {company.name?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate">{company.name}</span>
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 text-brand-700 shrink-0 ml-2" />}
                </DropdownMenuItem>
              );
            })}

            <DropdownMenuSeparator className="bg-stone-100 my-1" />

            <DropdownMenuItem
              onClick={() => setIsCreateModalOpen(true)}
              disabled={!account?.is_premium && companies.length >= 1}
              className="flex items-center gap-2 p-2 rounded-lg text-xs cursor-pointer text-brand-700 hover:text-brand-700 hover:bg-brand-50 font-semibold transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create organization</span>
              {!account?.is_premium && companies.length >= 1 && (
                <Lock className="h-3 w-3 text-stone-500 ml-auto" />
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create organization"
        description="Register a brand to organize events, sell tickets and receive M-Pesa payouts."
      >
        <div className="p-6">
          <CreateCompany
            refetch={refetch}
            closeDialog={() => setIsCreateModalOpen(false)}
          />
        </div>
      </Modal>
    </>
  );
}
