"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useInvoices } from "./hooks/use-invoices";
import { InvoicesTable } from "./components/invoices-table";
import { InvoicesFilters } from "./components/invoices-filters";
import { Button } from "@/components/ui/button";
import { Invoice } from "./types/invoice";

export function InvoicesPage() {
  const [initialInvoices, setInitialInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    invoices,
    allInvoices,
    pageCount,
    filters,
    sorting,
    pagination,
    updateFilters,
    handleSortingChange,
    handlePaginationChange,
    handleClearFilters,
  } = useInvoices({ initialInvoices });

  useEffect(() => {
    async function fetchInvoices() {
      try {
        setIsLoading(true);
        const response = await fetch('/api/invoices');
        
        if (!response.ok) {
          throw new Error('Failed to fetch invoices');
        }

        const data = await response.json();
        setInitialInvoices(data.invoices || []);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching invoices:', err);
        setError(err.message || 'Failed to load invoices');
      } finally {
        setIsLoading(false);
      }
    }

    fetchInvoices();
  }, []);

  const isEmpty = allInvoices.length === 0 && !isLoading;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">All Invoices</h1>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/pos">
            <Button>
              <Plus className="size-4" />
              New Sale
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="rounded-lg border bg-card">
        <div className="border-b p-4">
          <InvoicesFilters filters={filters} onFiltersChange={updateFilters} />
        </div>
        <div className="p-3">
          {isLoading ? (
            <div className="flex min-h-[400px] items-center justify-center">
              <div className="text-sm text-muted-foreground">Loading invoices...</div>
            </div>
          ) : (
            <InvoicesTable
              invoices={invoices}
              totalRows={allInvoices.length}
              sorting={sorting}
              onSort={handleSortingChange}
              pagination={pagination}
              onPaginationChange={handlePaginationChange}
              pageCount={pageCount}
            />
          )}
        </div>
      </div>

      {isEmpty && (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
          <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
            <h3 className="mt-4 text-lg font-semibold">No invoices found</h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              Invoices are generated from your sales. Create a sale in POS to see invoices here.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClearFilters}>
                Clear Filters
              </Button>
              <Link href="/dashboard/pos">
                <Button>Go to POS</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 