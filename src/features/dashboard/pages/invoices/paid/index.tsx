"use client";

import { useEffect, useState } from "react";
import { useInvoices } from "../hooks/use-invoices";
import { InvoicesTable } from "../components/invoices-table";
import { InvoicesFilters } from "../components/invoices-filters";
import { Invoice } from "../types/invoice";

export function PaidInvoicesPage() {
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
    async function fetchPaidInvoices() {
      try {
        setIsLoading(true);
        const response = await fetch("/api/invoices?paymentStatus=paid");

        if (!response.ok) {
          throw new Error("Failed to fetch paid invoices");
        }

        const data = await response.json();
        setInitialInvoices(data.invoices || []);
        setError(null);
      } catch (err: any) {
        console.error("Error fetching paid invoices:", err);
        setError(err.message || "Failed to load paid invoices");
      } finally {
        setIsLoading(false);
      }
    }

    fetchPaidInvoices();
  }, []);

  const isEmpty = allInvoices.length === 0 && !isLoading;

  // Calculate total revenue
  const totalRevenue = allInvoices.reduce(
    (sum, invoice) => sum + invoice.amount,
    0
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Paid Invoices</h1>
          <p className="text-sm text-muted-foreground">
            View payment history and completed transactions
          </p>
        </div>
        {!isEmpty && (
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Total Revenue</div>
            <div className="text-2xl font-bold text-green-600">
              ₹{totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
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
                Loading paid invoices...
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
              No paid invoices found
            </h3>
            <p className="mb-4 mt-2 text-sm text-muted-foreground">
              No payments have been received yet or there are no invoices
              matching your filters.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
