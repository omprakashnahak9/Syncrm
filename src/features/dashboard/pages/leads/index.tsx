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
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Leads</h1>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/leads/new">
            <Button>
              <Plus className="size-4" />
              New Lead
            </Button>
          </Link>
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        <div className="border-b p-4">
          <LeadsFilters filters={filters} onFiltersChange={updateFilters} />
        </div>
        <div className="p-3">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Loading your leads...</span>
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
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
          <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
            <h3 className="mt-4 text-lg font-semibold">No leads yet</h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              Start building your sales pipeline by adding your first lead or importing existing prospects.
            </p>
            <div className="flex gap-2">
              <Link href="/dashboard/leads/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lead
                </Button>
              </Link>
              <Button variant="outline" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 