"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface StockActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: any;
  action: 'sell' | 'restock';
  onSuccess: () => void;
}

export function StockActionDialog({ 
  open, 
  onOpenChange, 
  product, 
  action,
  onSuccess 
}: StockActionDialogProps) {
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    if (action === 'sell' && qty > product.stock) {
      toast.error(`Insufficient stock. Available: ${product.stock}`);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`/api/products/${product.id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quantity: qty,
          notes: notes || undefined
        })
      });

      const data = await res.json();

      if (data.success) {
        toast.success(data.message);
        onSuccess();
        onOpenChange(false);
        setQuantity("");
        setNotes("");
      } else {
        toast.error(data.error || `Failed to ${action} product`);
      }
    } catch (error) {
      toast.error(`Failed to ${action} product`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {action === 'sell' ? 'Sell Product' : 'Restock Product'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-4">
              <span className="font-medium">{product?.name}</span>
              <br />
              Current Stock: <span className="font-medium">{product?.stock} {product?.unit}</span>
            </p>
          </div>

          <div className="space-y-2">
            <Label>Quantity *</Label>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Enter quantity"
              min="1"
              max={action === 'sell' ? product?.stock : undefined}
              required
            />
            {action === 'sell' && (
              <p className="text-xs text-muted-foreground">
                Maximum: {product?.stock} units
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Notes (Optional)</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={`Add notes about this ${action}...`}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Processing...' : action === 'sell' ? 'Sell' : 'Restock'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
