"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Sale } from "../hooks/use-pos";
import { format } from "date-fns";

interface SaleDetailsDialogProps {
  sale: Sale | null;
  open: boolean;
  onClose: () => void;
}

export function SaleDetailsDialog({ sale, open, onClose }: SaleDetailsDialogProps) {
  if (!sale) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Sale Details - {sale.saleNumber}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Date</p>
              <p className="font-medium">
                {format(new Date(sale.createdAt), "MMM dd, yyyy HH:mm")}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Payment Method</p>
              <Badge>{sale.paymentMethod.toUpperCase()}</Badge>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-semibold mb-3">Customer Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p>{sale.customerName}</p>
              </div>
              {sale.customerPhone && (
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p>{sale.customerPhone}</p>
                </div>
              )}
              <div className={sale.customerPhone ? "col-span-2" : ""}>
                <p className="text-sm text-muted-foreground">Email</p>
                <p>{sale.customerEmail}</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h4 className="font-semibold mb-3">Items</h4>
            <div className="space-y-3">
              {sale.items?.map((item: any) => (
                <div key={item.id} className="flex justify-between border-b pb-2">
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} × ₹{item.unitPrice.toFixed(2)}
                      {item.discount > 0 && ` - ₹${item.discount.toFixed(2)} discount`}
                    </p>
                  </div>
                  <p className="font-semibold">₹{item.total.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>₹{sale.subtotal.toFixed(2)}</span>
            </div>
            {sale.tax > 0 && (
              <div className="flex justify-between">
                <span>Tax:</span>
                <span>₹{sale.tax.toFixed(2)}</span>
              </div>
            )}
            {sale.discount > 0 && (
              <div className="flex justify-between text-red-600">
                <span>Discount:</span>
                <span>-₹{sale.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total:</span>
              <span className="text-primary">₹{sale.total.toFixed(2)}</span>
            </div>
          </div>

          {sale.notes && (
            <div className="border-t pt-4">
              <p className="text-sm text-muted-foreground mb-1">Notes</p>
              <p>{sale.notes}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
