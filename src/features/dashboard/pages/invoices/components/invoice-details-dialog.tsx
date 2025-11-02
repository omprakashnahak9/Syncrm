"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";

interface InvoiceDetailsDialogProps {
  invoiceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceDetailsDialog({
  invoiceId,
  open,
  onOpenChange,
}: InvoiceDetailsDialogProps) {
  const [invoice, setInvoice] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch invoice details when dialog opens
  React.useEffect(() => {
    if (open && !invoice) {
      fetchInvoiceDetails();
    }
  }, [open]);

  const fetchInvoiceDetails = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/invoices/${invoiceId}`);
      const data = await response.json();

      if (data.success) {
        setInvoice(data.invoice);
      } else {
        setError(data.error || "Failed to load invoice");
      }
    } catch (err: any) {
      setError(err.message || "Failed to load invoice");
    } finally {
      setIsLoading(false);
    }
  };

  const getOrderStatusColor = (orderStatus: string) => {
    const status = orderStatus.toLowerCase();
    
    if (status.includes('confirmed') || status.includes('completed')) {
      return "bg-green-100 text-green-800 hover:bg-green-100";
    }
    if (status.includes('placed') || status.includes('processing')) {
      return "bg-blue-100 text-blue-800 hover:bg-blue-100";
    }
    if (status.includes('created') || status.includes('pending')) {
      return "bg-yellow-100 text-yellow-800 hover:bg-yellow-100";
    }
    if (status.includes('cancelled') || status.includes('rejected')) {
      return "bg-red-100 text-red-800 hover:bg-red-100";
    }
    if (status.includes('shipped') || status.includes('delivery')) {
      return "bg-purple-100 text-purple-800 hover:bg-purple-100";
    }
    
    return "bg-slate-100 text-slate-800 hover:bg-slate-100";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Invoice Details</DialogTitle>
          <DialogDescription>
            View complete invoice information and line items
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {invoice && !isLoading && (
          <div className="space-y-6">
            {/* Header Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Invoice Number
                </p>
                <p className="text-lg font-semibold">
                  {invoice.invoiceNumber}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-muted-foreground">
                  Status
                </p>
                <Badge className={getOrderStatusColor(invoice.orderStatus || 'Order Created')}>
                  {(invoice.orderStatus || 'Order Created').toUpperCase()}
                </Badge>
              </div>
            </div>

            <Separator />

            {/* Customer Info */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Customer Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-medium">{invoice.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{invoice.customerEmail}</p>
                </div>
                {invoice.customerPhone && (
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{invoice.customerPhone}</p>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Date Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Issue Date</p>
                <p className="font-medium">{formatDate(invoice.date)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Due Date</p>
                <p className="font-medium">{formatDate(invoice.dueDate)}</p>
              </div>
            </div>

            <Separator />

            {/* Items */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Items</h3>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-muted">
                    <tr>
                      <th className="text-left p-3 text-sm font-medium">
                        Item
                      </th>
                      <th className="text-center p-3 text-sm font-medium">
                        Qty
                      </th>
                      <th className="text-right p-3 text-sm font-medium">
                        Price
                      </th>
                      <th className="text-right p-3 text-sm font-medium">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items.map((item: any, index: number) => (
                      <tr key={index} className="border-t">
                        <td className="p-3">
                          <p className="font-medium">{item.productName}</p>
                          {item.productSku && (
                            <p className="text-sm text-muted-foreground">
                              SKU: {item.productSku}
                            </p>
                          )}
                        </td>
                        <td className="p-3 text-center">{item.quantity}</td>
                        <td className="p-3 text-right">
                          {formatCurrency(parseFloat(item.unitPrice))}
                        </td>
                        <td className="p-3 text-right font-medium">
                          {formatCurrency(parseFloat(item.total))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <Separator />

            {/* Totals */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">
                  {formatCurrency(invoice.subtotal)}
                </span>
              </div>

              {invoice.discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="font-medium text-green-600">
                    -{formatCurrency(invoice.discount)}
                  </span>
                </div>
              )}

              {invoice.tax > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span className="font-medium">
                    {formatCurrency(invoice.tax)}
                  </span>
                </div>
              )}

              <Separator />

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(invoice.total)}</span>
              </div>
            </div>

            {/* Payment Info */}
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Payment Method</p>
                <p className="font-medium capitalize">
                  {invoice.paymentMethod}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payment Status</p>
                <p className="font-medium capitalize">
                  {invoice.paymentStatus}
                </p>
              </div>
            </div>

            {/* Notes */}
            {invoice.notes && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">
                    Notes
                  </p>
                  <p className="text-sm">{invoice.notes}</p>
                </div>
              </>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
