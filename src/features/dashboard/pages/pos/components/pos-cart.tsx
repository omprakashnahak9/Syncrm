"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Minus, Plus } from "lucide-react";
import { CartItem } from "../hooks/use-pos";

interface POSCartProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onUpdateDiscount: (productId: string, discount: number) => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
}

export function POSCart({
  cart,
  onUpdateQuantity,
  onUpdateDiscount,
  onRemove,
  onClear,
}: POSCartProps) {
  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <p>Cart is empty</p>
        <p className="text-sm">Add products to start billing</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Cart Items ({cart.length})</h3>
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear All
        </Button>
      </div>

      <div className="flex-1 overflow-auto space-y-3">
        {cart.map((item) => (
          <div key={item.productId} className="border rounded-lg p-3 space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="font-medium">{item.productName}</p>
                <p className="text-sm text-muted-foreground">{item.productSku}</p>
                <p className="text-sm text-muted-foreground">
                  Stock: {item.stock}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onRemove(item.productId)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                disabled={item.quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                type="number"
                value={item.quantity}
                onChange={(e) =>
                  onUpdateQuantity(item.productId, parseInt(e.target.value) || 1)
                }
                className="w-20 text-center"
                min={1}
                max={item.stock}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                disabled={item.quantity >= item.stock}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <span className="text-sm">× ₹{item.unitPrice.toFixed(2)}</span>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm">Discount:</label>
              <Input
                type="number"
                value={item.discount}
                onChange={(e) =>
                  onUpdateDiscount(item.productId, parseFloat(e.target.value) || 0)
                }
                className="w-24"
                min={0}
                step={0.01}
              />
            </div>

            <div className="flex justify-between items-center pt-2 border-t">
              <span className="text-sm text-muted-foreground">Total:</span>
              <span className="font-semibold">₹{item.total.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
