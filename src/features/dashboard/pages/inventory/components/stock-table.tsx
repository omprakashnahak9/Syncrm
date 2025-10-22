"use client";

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
import { ArrowUpDown, Package } from "lucide-react";

interface StockTableProps {
  stocks: any[];
  onAddMovement: (stock: any) => void;
}

export function StockTable({ stocks, onAddMovement }: StockTableProps) {
  const getStockStatus = (stock: any) => {
    if (stock.availableQuantity <= 0) {
      return { label: "Out of Stock", variant: "destructive" as const };
    }
    if (stock.availableQuantity <= stock.reorderPoint) {
      return { label: "Low Stock", variant: "outline" as const };
    }
    if (stock.quantity >= stock.maxStockLevel) {
      return { label: "Overstock", variant: "secondary" as const };
    }
    return { label: "In Stock", variant: "default" as const };
  };

  if (stocks.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg">
        <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No stock records found</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Product</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
            <TableHead className="text-right">Available</TableHead>
            <TableHead className="text-right">Reserved</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {stocks.map((stock) => {
            const status = getStockStatus(stock);
            return (
              <TableRow key={stock.id}>
                <TableCell className="font-medium">
                  {stock.product?.name || 'Unknown'}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {stock.product?.sku || '-'}
                </TableCell>
                <TableCell>{stock.location?.name || 'Unknown'}</TableCell>
                <TableCell className="text-right">{stock.quantity}</TableCell>
                <TableCell className="text-right font-medium">
                  {stock.availableQuantity}
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {stock.reservedQuantity}
                </TableCell>
                <TableCell>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onAddMovement(stock)}
                  >
                    <ArrowUpDown className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
