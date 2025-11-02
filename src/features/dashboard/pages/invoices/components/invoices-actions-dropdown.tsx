"use client";

import { useState } from "react";
import { Invoice } from "@/features/dashboard/pages/invoices/types/invoice";
import {
  MoreHorizontal,
  Eye,
  Edit,
  Trash,
  Download,
  Send,
  Ban,
  CheckCircle2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { InvoiceDetailsDialog } from "./invoice-details-dialog";
import { EditInvoiceDialog } from "./edit-invoice-dialog";

interface InvoiceActionsProps {
  invoice: Invoice;
}

export function InvoiceActionsDropdown({ invoice }: InvoiceActionsProps) {
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const handleViewDetails = () => {
    setShowDetailsDialog(true);
  };

  const handleEditInvoice = () => {
    setShowEditDialog(true);
  };

  const handleEditSuccess = () => {
    // Reload the page to show updated data
    window.location.reload();
  };

  const handleMarkAsPaid = async () => {
    if (!confirm(`Mark invoice ${invoice.invoiceNumber} as paid?`)) return;

    try {
      const response = await fetch(`/api/pos/sales/${invoice.id}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "paid" }),
      });

      if (response.ok) {
        alert("Invoice marked as paid");
        window.location.reload();
      } else {
        throw new Error("Failed to update payment status");
      }
    } catch (error) {
      console.error("Error marking as paid:", error);
      alert("Failed to mark invoice as paid");
    }
  };

  const handleSendInvoice = async () => {
    if (
      !confirm(`Send invoice ${invoice.invoiceNumber} to ${invoice.email}?`)
    )
      return;

    try {
      const response = await fetch(`/api/invoices/${invoice.id}/resend`, {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        alert("Invoice sent successfully!");
      } else {
        throw new Error(data.error || "Failed to send invoice");
      }
    } catch (error: any) {
      console.error("Error sending invoice:", error);
      alert(error.message || "Failed to send invoice");
    }
  };

  const handleDownload = () => {
    // Open invoice PDF in new window for printing/saving
    window.open(`/api/invoices/${invoice.id}/pdf`, "_blank");
  };

  const handleCancelInvoice = async () => {
    if (
      !confirm(
        `Cancel invoice ${invoice.invoiceNumber}? This action cannot be undone.`
      )
    )
      return;

    try {
      const response = await fetch(`/api/pos/sales/${invoice.id}/cancel`, {
        method: "PATCH",
      });

      if (response.ok) {
        alert("Invoice cancelled");
        window.location.reload();
      } else {
        throw new Error("Failed to cancel invoice");
      }
    } catch (error) {
      console.error("Error cancelling invoice:", error);
      alert("Failed to cancel invoice");
    }
  };

  const handleDeleteInvoice = async () => {
    if (
      !confirm(
        `Delete invoice ${invoice.invoiceNumber}? This will permanently delete the sale record.`
      )
    )
      return;

    try {
      const response = await fetch(`/api/pos/sales/${invoice.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        alert("Invoice deleted");
        window.location.reload();
      } else {
        throw new Error("Failed to delete invoice");
      }
    } catch (error) {
      console.error("Error deleting invoice:", error);
      alert("Failed to delete invoice");
    }
  };

  return (
    <>
      <InvoiceDetailsDialog
        invoiceId={invoice.id}
        open={showDetailsDialog}
        onOpenChange={setShowDetailsDialog}
      />

      <EditInvoiceDialog
        invoiceId={invoice.id}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSuccess={handleEditSuccess}
      />

      <div className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={handleViewDetails}>
              <Eye className="mr-2 h-4 w-4" />
              <span>View Details</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleEditInvoice}>
              <Edit className="mr-2 h-4 w-4" />
              <span>Edit Invoice</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {invoice.status !== "paid" && (
              <DropdownMenuItem onClick={handleMarkAsPaid}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                <span>Mark as Paid</span>
              </DropdownMenuItem>
            )}
            {(invoice.status === "draft" || invoice.status === "pending") && (
              <DropdownMenuItem onClick={handleSendInvoice}>
                <Send className="mr-2 h-4 w-4" />
                <span>Send Invoice</span>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              <span>Download PDF</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {invoice.status !== "cancelled" ? (
              <DropdownMenuItem
                onClick={handleCancelInvoice}
                className="text-red-600"
              >
                <Ban className="mr-2 h-4 w-4" />
                <span>Cancel Invoice</span>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                onClick={handleDeleteInvoice}
                className="text-red-600"
              >
                <Trash className="mr-2 h-4 w-4" />
                <span>Delete Invoice</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}
