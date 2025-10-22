"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2, ShoppingCart, PackagePlus, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { StockActionDialog } from "./stock-action-dialog";

interface ProductsTableProps {
  products: any[];
  onEdit: (product: any) => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
}

export function ProductsTable({ products, onEdit, onDelete, onRefresh }: ProductsTableProps) {
  const [stockDialog, setStockDialog] = useState<{
    open: boolean;
    product: any;
    action: 'sell' | 'restock';
  }>({
    open: false,
    product: null,
    action: 'sell'
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      active: "default",
      inactive: "secondary",
      discontinued: "destructive",
    };

    return (
      <Badge variant={variants[status] || "outline"}>
        {status}
      </Badge>
    );
  };

  const getStockBadge = (stock: number, minThreshold: number = 20) => {
    if (stock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (stock <= minThreshold) {
      return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Low Stock</Badge>;
    }
    return null;
  };

  const handleSell = (product: any) => {
    setStockDialog({ open: true, product, action: 'sell' });
  };

  const handleRestock = (product: any) => {
    setStockDialog({ open: true, product, action: 'restock' });
  };

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No products found. Create your first product to get started.
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{product.name}</div>
                      {product.description && (
                        <div className="text-sm text-muted-foreground line-clamp-1">
                          {product.description}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{product.sku || '-'}</TableCell>
                  <TableCell>{product.category || '-'}</TableCell>
                  <TableCell>{formatPrice(product.price)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className={product.stock === 0 ? 'text-destructive font-medium' : product.stock <= (product.minThreshold || 20) ? 'text-yellow-600 font-medium' : ''}>
                        {product.stock} {product.unit}
                      </span>
                      {getStockBadge(product.stock, product.minThreshold)}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(product.status)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleSell(product)} disabled={product.stock === 0}>
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Sell Product
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRestock(product)}>
                          <PackagePlus className="h-4 w-4 mr-2" />
                          Restock
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onEdit(product)}>
                          <Pencil className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this product?')) {
                              onDelete(product.id);
                            }
                          }}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <StockActionDialog
        open={stockDialog.open}
        onOpenChange={(open) => setStockDialog({ ...stockDialog, open })}
        product={stockDialog.product}
        action={stockDialog.action}
        onSuccess={onRefresh}
      />
    </>
  );
}
