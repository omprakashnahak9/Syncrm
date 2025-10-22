"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, Warehouse, AlertTriangle, TrendingUp, DollarSign, MapPin } from "lucide-react";
import { useInventory } from "../hooks/use-inventory";

export function InventoryOverview() {
  const { analytics, loading } = useInventory();

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const stats = [
    {
      title: "Total Stock Value",
      value: `$${analytics?.totalStockValue?.toLocaleString() || 0}`,
      icon: DollarSign,
      description: "Current inventory value"
    },
    {
      title: "Products in Stock",
      value: analytics?.productsWithStock || 0,
      icon: Package,
      description: "Active products"
    },
    {
      title: "Active Locations",
      value: analytics?.locationsCount || 0,
      icon: MapPin,
      description: "Warehouses & stores"
    },
    {
      title: "Low Stock Items",
      value: analytics?.lowStockCount || 0,
      icon: AlertTriangle,
      description: "Need reordering",
      alert: (analytics?.lowStockCount || 0) > 0
    },
    {
      title: "Active Alerts",
      value: analytics?.activeAlertsCount || 0,
      icon: AlertTriangle,
      description: "Unresolved issues",
      alert: (analytics?.activeAlertsCount || 0) > 0
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.alert ? 'text-destructive' : 'text-muted-foreground'}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${stat.alert ? 'text-destructive' : ''}`}>
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {analytics?.recentMovements?.length > 0 ? (
            <div className="space-y-2">
              {analytics.recentMovements.slice(0, 5).map((movement: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm capitalize">{movement.movementType}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {movement.quantity} units
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No recent activity</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
