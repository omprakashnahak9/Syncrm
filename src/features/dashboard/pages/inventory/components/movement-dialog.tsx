"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useInventory } from "../hooks/use-inventory";

interface MovementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialStock?: any;
}

export function MovementDialog({ open, onOpenChange, initialStock }: MovementDialogProps) {
  const { locations, createMovement } = useInventory();
  const [formData, setFormData] = useState({
    productId: "",
    fromLocationId: "",
    toLocationId: "",
    movementType: "transfer",
    quantity: "",
    unitCost: "",
    notes: ""
  });

  useEffect(() => {
    if (initialStock) {
      setFormData(prev => ({
        ...prev,
        productId: initialStock.productId,
        fromLocationId: initialStock.locationId
      }));
    }
  }, [initialStock]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const movementData = {
      ...formData,
      quantity: parseInt(formData.quantity),
      unitCost: formData.unitCost ? parseFloat(formData.unitCost) : undefined,
      fromLocationId: formData.fromLocationId || undefined,
      toLocationId: formData.toLocationId || undefined
    };

    const result = await createMovement(movementData);
    if (result) {
      onOpenChange(false);
      setFormData({
        productId: "",
        fromLocationId: "",
        toLocationId: "",
        movementType: "transfer",
        quantity: "",
        unitCost: "",
        notes: ""
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Record Inventory Movement</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Movement Type</Label>
            <Select
              value={formData.movementType}
              onValueChange={(value) => setFormData({ ...formData, movementType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="purchase">Purchase</SelectItem>
                <SelectItem value="sale">Sale</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
                <SelectItem value="adjustment">Adjustment</SelectItem>
                <SelectItem value="return">Return</SelectItem>
                <SelectItem value="damage">Damage</SelectItem>
                <SelectItem value="loss">Loss</SelectItem>
                <SelectItem value="found">Found</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.movementType === 'transfer' && (
            <>
              <div className="space-y-2">
                <Label>From Location</Label>
                <Select
                  value={formData.fromLocationId}
                  onValueChange={(value) => setFormData({ ...formData, fromLocationId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>To Location</Label>
                <Select
                  value={formData.toLocationId}
                  onValueChange={(value) => setFormData({ ...formData, toLocationId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((loc) => (
                      <SelectItem key={loc.id} value={loc.id}>
                        {loc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label>Quantity</Label>
            <Input
              type="number"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              required
              min="1"
            />
          </div>

          <div className="space-y-2">
            <Label>Unit Cost (Optional)</Label>
            <Input
              type="number"
              step="0.01"
              value={formData.unitCost}
              onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Record Movement</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
