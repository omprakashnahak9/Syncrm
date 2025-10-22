"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, ShoppingBag, TrendingUp, Calendar } from "lucide-react";
import { format } from "date-fns";

interface CustomerSalesHistoryProps {
  customerEmail: string;
  onViewSale?: (saleId: string) => void;
}

export function CustomerSalesHistory({
  customerEmail,
  onViewSale,
}: CustomerSalesHistoryProps) {
  const [sales, setSales] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (customerEmail) {
      fetchCustomerSales();
    }
  }, [customerEmail]);

  const fetchCustomerSales = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/customers/${encodeURIComponent(customerEmail)}/sales`
      );

      if (!response.ok) throw new Error("Failed to fetch sales");

      const data = await response.json();
      setSales(data.sales || []);
      setStatistics(data.statistics || null);
    } catch (error) {
      console.error("Error fetching customer sales:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-muted-foreground">
            Loading purchase history...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ₹{statistics.totalSpent.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                Across {statistics.totalOrders} orders
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Average Order Value
              </CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ₹{statistics.averageOrderValue.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">Per order</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Last Purchase
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statistics.lastPurchaseDate
                  ? format(new Date(statistics.lastPurchaseDate), "MMM dd")
                  : "N/A"}
              </div>
              <p className="text-xs text-muted-foreground">
                {statistics.lastPurchaseDate
                  ? format(new Date(statistics.lastPurchaseDate), "yyyy")
                  : "No purchases"}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Sales History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Purchase History</CardTitle>
        </CardHeader>
        <CardContent>
          {sales.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No purchase history found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Date</TableHead>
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
                    <TableCell className="font-medium">
                      {sale.saleNumber}
                    </TableCell>
                    <TableCell>
                      {format(new Date(sale.createdAt), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell>{sale.items?.length || 0}</TableCell>
                    <TableCell className="font-semibold">
                      ₹{parseFloat(sale.total).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {sale.paymentMethod.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          sale.paymentStatus === "paid" ? "default" : "outline"
                        }
                      >
                        {sale.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onViewSale?.(sale.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
