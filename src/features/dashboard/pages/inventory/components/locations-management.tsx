"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, MapPin, Warehouse, Store, Package } from "lucide-react";
import { useInventory } from "../hooks/use-inventory";
import { LocationDialog } from "./location-dialog";

export function LocationsManagement() {
  const { locations, loading } = useInventory();
  const [dialogOpen, setDialogOpen] = useState(false);

  const getLocationIcon = (type: string) => {
    switch (type) {
      case 'warehouse': return Warehouse;
      case 'store': return Store;
      case 'supplier': return Package;
      default: return MapPin;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Location
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {locations.map((location) => {
            const Icon = getLocationIcon(location.type);
            return (
              <Card key={location.id}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {location.name}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="capitalize">
                        {location.type}
                      </Badge>
                      <Badge variant={location.isActive ? "default" : "secondary"}>
                        {location.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Code: {location.code}
                    </p>
                    {location.address && (
                      <p className="text-xs text-muted-foreground">
                        {location.address}
                      </p>
                    )}
                    {location.contactPerson && (
                      <p className="text-xs text-muted-foreground">
                        Contact: {location.contactPerson}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <LocationDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
