"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Package } from "lucide-react";
import { useInventory } from "../hooks/use-inventory";
import { format } from "date-fns";

export function MovementsHistory() {
  const { movements, loading } = useInventory();

  const getMovementColor = (type: string) => {
    const colors: Record<string, string> = {
      purchase: "bg-green-500/10 text-green-500",
      sale: "bg-blue-500/10 text-blue-500",
      transfer: "bg-purple-500/10 text-purple-500",
      adjustment: "bg-yellow-500/10 text-yellow-500",
      return: "bg-orange-500/10 text-orange-500",
      damage: "bg-red-500/10 text-red-500",
      loss: "bg-red-500/10 text-red-500",
      found: "bg-green-500/10 text-green-500"
    };
    return colors[type] || "bg-gray-500/10 text-gray-500";
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (movements.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg">
        <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No movements recorded yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {movements.map((movement) => (
        <Card key={movement.id}>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Badge className={getMovementColor(movement.movementType)}>
                    {movement.movementType}
                  </Badge>
                  <span className="text-sm font-medium">
                    {movement.product?.name || 'Unknown Product'}
                  </span>
                </div>

                {movement.movementType === 'transfer' && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{movement.fromLocation?.name || 'Unknown'}</span>
                    <ArrowRight className="h-4 w-4" />
                    <span>{movement.toLocation?.name || 'Unknown'}</span>
                  </div>
                )}

                {movement.notes && (
                  <p className="text-sm text-muted-foreground">{movement.notes}</p>
                )}

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>
                    {format(new Date(movement.createdAt), 'MMM dd, yyyy HH:mm')}
                  </span>
                  {movement.performedBy && (
                    <span>By: {movement.performedBy}</span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="text-lg font-bold">
                  {movement.quantity} units
                </div>
                {movement.totalCost && (
                  <div className="text-sm text-muted-foreground">
                    ${movement.totalCost.toFixed(2)}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
