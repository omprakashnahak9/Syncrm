"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Trash2 } from "lucide-react";
import { Sale } from "../hooks/use-pos";
import { format } from "date-fns";

interface SalesHistoryProps {
  sales: Sale[];
  onViewSale: (sale: Sale) => void;
  onDeleteSale: (saleId: string) => void;
}

export function SalesHistory({ sales, onViewSale, onDeleteSale }: SalesHistoryProps) {
  if (sales.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No sales found
      </div>
    );
  }

  const getPaymentMethodBadge = (method: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      cash: "default",
      card: "secondary",
      upi: "outline",
    };
    return variants[method] || "default";
  };

  const getPaymentStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "destructive" | "outline"> = {
      paid: "default",
      pending: "outline",
      failed: "destructive",
    };
    return variants[status] || "default";
  };

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sale #</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sales.map((sale) => (
            <TableRow key={sale.id}>
              <TableCell className="font-medium">{sale.saleNumber}</TableCell>
              <TableCell>
                {format(new Date(sale.createdAt), "MMM dd, yyyy HH:mm")}
              </TableCell>
              <TableCell>
                {sale.customerName}
              </TableCell>
              <TableCell>{sale.items?.length || 0}</TableCell>
              <TableCell className="font-semibold">
                ₹{sale.total.toFixed(2)}
              </TableCell>
              <TableCell>
                <Badge variant={getPaymentMethodBadge(sale.paymentMethod)}>
                  {sale.paymentMethod.toUpperCase()}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={getPaymentStatusBadge(sale.paymentStatus)}>
                  {sale.paymentStatus}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onViewSale(sale)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDeleteSale(sale.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
