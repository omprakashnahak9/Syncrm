"use client";

import { useEffect, useState } from "react";
import { useInvoices } from "../hooks/use-invoices";
import { InvoicesTable } from "../components/invoices-table";
import { InvoicesFilters } from "../components/invoices-filters";
import { Invoice } from "../types/invoice";

export function PendingInvoicesPage() {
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
    async function fetchPendingInvoices() {
      try {
        setIsLoading(true);
        const response = await fetch("/api/invoices?paymentStatus=pending");

        if (!response.ok) {
          throw new Error("Failed to fetch pending invoices");
        }

        const data = await response.json();
        setInitialInvoices(data.invoices || []);
        setError(null);
      } catch (err: any) {
        console.error("Error fetching pending invoices:", err);
        setError(err.message || "Failed to load pending invoices");
      } finally {
        setIsLoading(false);
      }
    }

    fetchPendingInvoices();
  }, []);

  const isEmpty = allInvoices.length === 0 && !isLoading;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Pending Invoices
          </h1>
          <p className="text-sm text-muted-foreground">
            Track unpaid invoices and send payment reminders
          </p>
        </div>
        {!isEmpty && (
          <div className="text-sm text-muted-foreground">
            {allInvoices.length} pending{" "}
            {allInvoices.length === 1 ? "invoice" : "invoices"}
          </div>
        )}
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
              <div className="text-sm text-muted-foreground">
                Loading pending invoices...
              </div>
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
            <h3 className="mt-4 text-lg font-semibold">
              No pending invoices found
            </h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              All invoices have been paid or there are no invoices matching your
              filters.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
