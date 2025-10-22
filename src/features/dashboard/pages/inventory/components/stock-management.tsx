"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Package } from "lucide-react";
import { useInventory } from "../hooks/use-inventory";
import { StockTable } from "./stock-table";
import { MovementDialog } from "./movement-dialog";

export function StockManagement() {
  const { stocks, loading, fetchStocks } = useInventory();
  const [search, setSearch] = useState("");
  const [movementDialogOpen, setMovementDialogOpen] = useState(false);
  const [selectedStock, setSelectedStock] = useState<any>(null);

  const filteredStocks = stocks.filter(stock => 
    stock.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
    stock.product?.sku?.toLowerCase().includes(search.toLowerCase()) ||
    stock.location?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddMovement = (stock?: any) => {
    setSelectedStock(stock || null);
    setMovementDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products or locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <Button onClick={() => handleAddMovement()}>
          <Plus className="h-4 w-4 mr-2" />
          Record Movement
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Package className="h-8 w-8 animate-pulse text-muted-foreground" />
        </div>
      ) : (
        <StockTable 
          stocks={filteredStocks} 
          onAddMovement={handleAddMovement}
        />
      )}

      <MovementDialog
        open={movementDialogOpen}
        onOpenChange={setMovementDialogOpen}
        initialStock={selectedStock}
      />
    </div>
  );
}
