"use client";

import Link from "next/link";
import { Plus, Loader2 } from "lucide-react";
import { useLeads } from "./hooks/use-leads";
import { LeadsTable } from "./components/leads-table";
import { LeadsFilters } from "./components/leads-filters";
import { Button } from "@/components/ui/button";

export function LeadsPage() {
  const {
    leads,
    allLeads,
    pageCount,
    filters,
    sorting,
    pagination,
    loading,
    updateFilters,
    handleSortingChange,
    handlePaginationChange,
    handleClearFilters,
    refreshLeads,
  } = useLeads();

  const isEmpty = !loading && allLeads.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
          <h1 className="text-2xl md:text-3xl font-bold text-[#111111]">Leads Management</h1>
          <p className="text-gray-600 font-medium mt-1">Manage your sales pipeline</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/leads/new">
            <Button className="bg-[#111111] text-white border-2 border-[#111111] rounded-xl shadow-[3px_3px_0px_0px_#666666] hover:scale-105 transition-all font-semibold">
              <Plus className="size-4 mr-2" />
              New Lead
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
        <div className="border-b-2 border-[#111111] p-6 bg-gradient-to-r from-[#E9D5FF] to-[#C084FC]">
          <LeadsFilters filters={filters} onFiltersChange={updateFilters} />
        </div>
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="bg-gradient-to-r from-[#BFDBFE] to-[#93C5FD] border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform rotate-1">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                    <Loader2 className="h-5 w-5 animate-spin text-[#111111]" />
                  </div>
                  <span className="text-[#111111] font-bold">Loading your leads...</span>
                </div>
              </div>
            </div>
          ) : (
            <LeadsTable
              leads={leads}
              totalRows={allLeads.length}
              sorting={sorting}
              onSort={handleSortingChange}
              pagination={pagination}
              onPaginationChange={handlePaginationChange}
              pageCount={pageCount}
              onLeadUpdated={refreshLeads}
            />
          )}
        </div>
      </div>

      {isEmpty && (
        <div className="flex min-h-[400px] flex-col items-center justify-center">
          <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1 text-center max-w-md">
            <div className="w-16 h-16 bg-gradient-to-r from-[#FEF08A] to-[#FDE047] border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111] mx-auto mb-4">
              <Plus className="h-8 w-8 text-[#111111]" />
            </div>
            <h3 className="text-xl font-bold text-[#111111] mb-2">No leads yet</h3>
            <p className="text-gray-600 font-medium mb-6">
              Start building your sales pipeline by adding your first lead or importing existing prospects.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/dashboard/leads/new">
                <Button className="bg-gradient-to-r from-[#E9D5FF] to-[#C084FC] border-2 border-[#111111] text-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:scale-105 transition-all font-semibold">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lead
                </Button>
              </Link>
              <Button 
                variant="outline" 
                onClick={handleClearFilters}
                className="bg-white border-2 border-[#111111] text-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111] hover:bg-gray-50 hover:scale-105 transition-all font-semibold"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 