"use client";

import { useState } from "react";
import { Plus, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductsTable } from "./components/products-table-enhanced";
import { ProductDialog } from "./components/product-dialog";
import { useProducts } from "./hooks/use-products";

export function ProductsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("all-products");
  const { products, loading, createProduct, updateProduct, deleteProduct, refetch } = useProducts();

  const handleCreate = () => {
    setSelectedProduct(null);
    setDialogOpen(true);
  };

  const handleEdit = (product: any) => {
    setSelectedProduct(product);
    setDialogOpen(true);
  };

  const handleSave = async (data: any) => {
    if (selectedProduct) {
      await updateProduct(selectedProduct.id, data);
    } else {
      await createProduct(data);
    }
    setDialogOpen(false);
  };

  // Get unique categories from products
  const categories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage your product catalog
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          New Product
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="all-products">All Products</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="all-products" className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Package className="h-8 w-8 animate-pulse text-muted-foreground" />
            </div>
          ) : (
            <ProductsTable
              products={products}
              onEdit={handleEdit}
              onDelete={deleteProduct}
              onRefresh={refetch}
            />
          )}
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.length === 0 ? (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No categories found</p>
                <p className="text-sm mt-2">Add products with categories to see them here</p>
              </div>
            ) : (
              categories.map((category) => {
                const categoryProducts = products.filter(p => p.category === category);
                const totalStock = categoryProducts.reduce((sum, p) => sum + (p.stock || 0), 0);
                const totalValue = categoryProducts.reduce((sum, p) => sum + (p.price * (p.stock || 0)), 0);

                return (
                  <div
                    key={category}
                    className="border rounded-lg p-4 hover:border-primary transition-colors cursor-pointer"
                    onClick={() => {
                      // Could add filtering by category here
                      setActiveTab("all-products");
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{category}</h3>
                        <p className="text-sm text-muted-foreground">
                          {categoryProducts.length} products
                        </p>
                      </div>
                      <Package className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Stock:</span>
                        <span className="font-medium">{totalStock} units</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Value:</span>
                        <span className="font-medium">₹{totalValue.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </TabsContent>
      </Tabs>

      <ProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={selectedProduct}
        onSave={handleSave}
      />
    </div>
  );
}
