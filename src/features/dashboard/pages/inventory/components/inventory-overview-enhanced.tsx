"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, AlertTriangle, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";

export function InventoryOverview() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch products
      const productsRes = await fetch('/api/products');
      const productsData = await productsRes.json();
      
      if (productsData.success) {
        setProducts(productsData.products);
        
        // Calculate analytics from products
        const totalValue = productsData.products.reduce((sum: number, p: any) => 
          sum + (p.stock * (p.cost || p.price || 0)), 0
        );
        const productsInStock = productsData.products.filter((p: any) => p.stock > 0).length;
        const lowStockCount = productsData.products.filter((p: any) => 
          p.stock > 0 && p.stock <= (p.minThreshold || 20)
        ).length;
        
        setAnalytics({
          totalStockValue: totalValue,
          productsInStock,
          lowStockCount,
          totalProducts: productsData.products.length
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const getStockBadge = (stock: number, minThreshold: number = 20) => {
    if (stock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (stock <= minThreshold) {
      return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600 border-yellow-500/20">Low Stock</Badge>;
    }
    return <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">In Stock</Badge>;
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  const stats = [
    {
      title: "Total Stock Value",
      value: formatPrice(analytics?.totalStockValue || 0),
      icon: DollarSign,
      description: "Current inventory value"
    },
    {
      title: "Total Products",
      value: analytics?.totalProducts || 0,
      icon: Package,
      description: "All products"
    },
    {
      title: "Products in Stock",
      value: analytics?.productsInStock || 0,
      icon: Package,
      description: "Available products"
    },
    {
      title: "Low Stock Items",
      value: analytics?.lowStockCount || 0,
      icon: AlertTriangle,
      description: "Need reordering",
      alert: (analytics?.lowStockCount || 0) > 0
    }
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
          <CardTitle>Products Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No products found. Create your first product to get started.</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                    <TableHead className="text-right">Min Threshold</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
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
                      <TableCell className="text-muted-foreground">{product.sku || '-'}</TableCell>
                      <TableCell>{product.category || '-'}</TableCell>
                      <TableCell className="text-right">{formatPrice(product.price)}</TableCell>
                      <TableCell className="text-right">
                        <span className={product.stock === 0 ? 'text-destructive font-medium' : product.stock <= (product.minThreshold || 20) ? 'text-yellow-600 font-medium' : 'font-medium'}>
                          {product.stock} {product.unit}
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {product.minThreshold || 20} {product.unit}
                      </TableCell>
                      <TableCell>
                        {getStockBadge(product.stock, product.minThreshold)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
