"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Eye, Package, XCircle, CheckCircle, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { SaleDetailsDialog } from "@/features/dashboard/pages/pos/components/sale-details-dialog";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [syncingOrders, setSyncingOrders] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchOrders();
  }, [activeTab]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeTab === "pending") params.append("status", "pending");
      if (activeTab === "completed") params.append("status", "completed");

      console.log("Fetching orders from:", `/api/orders/from-sales?${params}`);
      const response = await fetch(`/api/orders/from-sales?${params}`);
      
      console.log("Response status:", response.status);
      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error response:", errorData);
        throw new Error(errorData.error || "Failed to fetch orders");
      }

      const data = await response.json();
      console.log("Orders data:", data);
      setOrders(data.orders || []);
    } catch (error: any) {
      console.error("Error fetching orders:", error);
      console.error("Error message:", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewOrder = (order: any) => {
    setSelectedOrder(order);
    setDetailsOpen(true);
  };

  const handleSyncOrder = async (orderId: string) => {
    try {
      setSyncingOrders(prev => new Set(prev).add(orderId));
      
      const response = await fetch('/api/orders/sync-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ saleId: orderId }),
      });

      const data = await response.json();

      if (data.success) {
        alert(`Order synced successfully!\nStatus: ${data.orderStatus}\nConfirmed: ${data.confirmed ? 'Yes' : 'No'}`);
        // Refresh orders
        fetchOrders();
      } else {
        alert(`Failed to sync order: ${data.error || data.message}`);
      }
    } catch (error: any) {
      console.error('Sync error:', error);
      alert(`Error syncing order: ${error.message}`);
    } finally {
      setSyncingOrders(prev => {
        const newSet = new Set(prev);
        newSet.delete(orderId);
        return newSet;
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { variant: "default" | "outline" | "secondary" | "destructive", className?: string }> = {
      "Order Created": { variant: "outline", className: "bg-blue-50 text-blue-700 border-blue-200" },
      "Order Placed": { variant: "default", className: "bg-green-50 text-green-700 border-green-200" },
      "Order Cancelled": { variant: "destructive", className: "bg-red-50 text-red-700 border-red-200" },
      completed: { variant: "default" },
      pending: { variant: "outline" },
      paid: { variant: "default" },
    };
    return statusConfig[status] || { variant: "outline" };
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === "all") return true;
    if (activeTab === "cancelled") {
      // Cancelled shows Order Cancelled orders
      return order.status === "Order Cancelled";
    }
    if (activeTab === "completed") {
      // Completed shows Order Created and Order Placed
      return order.status === "Order Placed" || order.status === "completed";
    }
    return true;
  });

  const stats = {
    total: orders.length,
    cancelled: orders.filter((o) => o.status === "Order Cancelled").length,
    completed: orders.filter((o) => o.status === "Order Created" || o.status === "Order Placed").length,
    totalRevenue: orders
      .filter((o) => o.status === "Order Created" || o.status === "Order Placed")
      .reduce((sum, o) => sum + parseFloat(o.total), 0),
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground">
            Manage and track all customer orders
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.cancelled}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{stats.totalRevenue.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="all">All Orders</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <Package className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <p className="text-lg font-medium">No orders found</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Orders will appear here after you make sales in the POS system.
                </p>
                <Button
                  className="mt-4"
                  onClick={() => (window.location.href = "/dashboard/pos")}
                >
                  Go to POS
                </Button>
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell>
                      {format(new Date(order.createdAt), "MMM dd, yyyy HH:mm")}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-sm text-muted-foreground">
                          {order.customerEmail}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{order.itemCount}</TableCell>
                    <TableCell className="font-semibold">
                      ₹{parseFloat(order.total).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {order.paymentMethod.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={getStatusBadge(order.status).variant}
                        className={getStatusBadge(order.status).className}
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {order.status === "Order Created" && order.confirmationCallId && (
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handleSyncOrder(order.id)}
                            disabled={syncingOrders.has(order.id)}
                            title="Sync order status from call"
                          >
                            <RefreshCw className={`h-4 w-4 ${syncingOrders.has(order.id) ? 'animate-spin' : ''}`} />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleViewOrder(order)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <SaleDetailsDialog
        sale={selectedOrder}
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
      />
    </div>
  );
}
