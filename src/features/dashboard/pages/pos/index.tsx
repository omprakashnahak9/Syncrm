"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ShoppingCart, History, CreditCard } from "lucide-react";
import { usePOS } from "./hooks/use-pos";
import { ProductSearch } from "./components/product-search";
import { POSCart } from "./components/pos-cart";
import { CheckoutDialog } from "./components/checkout-dialog";
import { SalesHistory } from "./components/sales-history";
import { SaleDetailsDialog } from "./components/sale-details-dialog";
import { Sale } from "./hooks/use-pos";

export default function POSPage() {
  const {
    cart,
    sales,
    loading,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    calculateTotals,
    createSale,
    fetchSales,
  } = usePOS();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [saleDetailsOpen, setSaleDetailsOpen] = useState(false);

  const { subtotal, itemCount } = calculateTotals();

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  const handleCheckout = async (data: any) => {
    const sale = await createSale(data);
    if (sale) {
      setCheckoutOpen(false);
      fetchSales();
    }
  };

  const handleViewSale = (sale: Sale) => {
    setSelectedSale(sale);
    setSaleDetailsOpen(true);
  };

  const handleDeleteSale = async (saleId: string) => {
    if (!confirm("Are you sure you want to delete this sale?")) return;

    try {
      const response = await fetch(`/api/pos/sales/${saleId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchSales();
      }
    } catch (error) {
      console.error("Error deleting sale:", error);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Point of Sale</h1>
          <p className="text-muted-foreground">
            Quick billing and sales management
          </p>
        </div>
      </div>

      <Tabs defaultValue="billing" className="space-y-6">
        <TabsList>
          <TabsTrigger value="billing">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Billing
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4 mr-2" />
            Sales History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="billing" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Search Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <ProductSearch onAddToCart={addToCart} />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="h-[600px] flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Cart</span>
                    <span className="text-sm font-normal text-muted-foreground">
                      {itemCount} items
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 overflow-hidden">
                  <POSCart
                    cart={cart}
                    onUpdateQuantity={(id, qty) =>
                      updateCartItem(id, { quantity: qty })
                    }
                    onUpdateDiscount={(id, disc) =>
                      updateCartItem(id, { discount: disc })
                    }
                    onRemove={removeFromCart}
                    onClear={clearCart}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex justify-between text-lg">
                    <span>Subtotal:</span>
                    <span className="font-bold">₹{subtotal.toFixed(2)}</span>
                  </div>
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => setCheckoutOpen(true)}
                    disabled={cart.length === 0}
                  >
                    <CreditCard className="h-5 w-5 mr-2" />
                    Proceed to Checkout
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Sales History</CardTitle>
            </CardHeader>
            <CardContent>
              <SalesHistory
                sales={sales}
                onViewSale={handleViewSale}
                onDeleteSale={handleDeleteSale}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CheckoutDialog
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        subtotal={subtotal}
        onCheckout={handleCheckout}
        loading={loading}
      />

      <SaleDetailsDialog
        sale={selectedSale}
        open={saleDetailsOpen}
        onClose={() => setSaleDetailsOpen(false)}
      />
    </div>
  );
}
