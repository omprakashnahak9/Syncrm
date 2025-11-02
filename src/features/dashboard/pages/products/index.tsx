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
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="bg-white border-2 border-[#111111] rounded-2xl p-6 shadow-[4px_4px_0px_0px_#111111] transform rotate-1">
          <h1 className="text-2xl md:text-3xl font-bold text-[#111111]">Products</h1>
          <p className="text-gray-600 font-medium mt-1">
            Manage your product catalog
          </p>
        </div>
        <Button 
          onClick={handleCreate}
          className="bg-[#111111] text-white border-2 border-[#111111] rounded-xl shadow-[3px_3px_0px_0px_#666666] hover:scale-105 transition-all font-semibold"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Product
        </Button>
      </div>

      <div className="bg-white border-2 border-[#111111] rounded-2xl shadow-[4px_4px_0px_0px_#111111] transform -rotate-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="border-b-2 border-[#111111] p-6 bg-gradient-to-r from-[#FEF08A] to-[#FDE047]">
            <TabsList className="bg-white border-2 border-[#111111] rounded-xl shadow-[2px_2px_0px_0px_#111111]">
              <TabsTrigger 
                value="all-products"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#E9D5FF] data-[state=active]:to-[#C084FC] data-[state=active]:border-2 data-[state=active]:border-[#111111] data-[state=active]:rounded-lg data-[state=active]:shadow-[1px_1px_0px_0px_#111111] font-semibold text-[#111111]"
              >
                All Products
              </TabsTrigger>
              <TabsTrigger 
                value="categories"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#E9D5FF] data-[state=active]:to-[#C084FC] data-[state=active]:border-2 data-[state=active]:border-[#111111] data-[state=active]:rounded-lg data-[state=active]:shadow-[1px_1px_0px_0px_#111111] font-semibold text-[#111111]"
              >
                Categories
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="p-6">
            <TabsContent value="all-products" className="mt-0">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="bg-gradient-to-r from-[#BFDBFE] to-[#93C5FD] border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] transform rotate-1">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                        <Package className="h-5 w-5 animate-pulse text-[#111111]" />
                      </div>
                      <span className="text-[#111111] font-bold">Loading products...</span>
                    </div>
                  </div>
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

            <TabsContent value="categories" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.length === 0 ? (
                  <div className="col-span-full">
                    <div className="bg-white border-2 border-[#111111] rounded-2xl p-8 shadow-[4px_4px_0px_0px_#111111] transform rotate-1 text-center">
                      <div className="w-16 h-16 bg-gradient-to-r from-[#FED7D7] to-[#FCA5A5] border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111] mx-auto mb-4">
                        <Package className="h-8 w-8 text-[#111111]" />
                      </div>
                      <p className="text-[#111111] font-bold text-lg mb-2">No categories found</p>
                      <p className="text-gray-600 font-medium">Add products with categories to see them here</p>
                    </div>
                  </div>
                ) : (
                  categories.map((category) => {
                    const categoryProducts = products.filter(p => p.category === category);
                    const totalStock = categoryProducts.reduce((sum, p) => sum + (p.stock || 0), 0);
                    const totalValue = categoryProducts.reduce((sum, p) => sum + (p.price * (p.stock || 0)), 0);

                    return (
                      <div
                        key={category}
                        className="bg-gradient-to-br from-[#BBF7D0] to-[#86EFAC] border-2 border-[#111111] rounded-2xl p-6 shadow-[3px_3px_0px_0px_#111111] hover:scale-105 transition-transform cursor-pointer"
                        onClick={() => {
                          setActiveTab("all-products");
                        }}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-bold text-lg text-[#111111]">{category}</h3>
                            <p className="text-gray-700 font-medium">
                              {categoryProducts.length} products
                            </p>
                          </div>
                          <div className="w-10 h-10 bg-white border-2 border-[#111111] rounded-xl flex items-center justify-center shadow-[2px_2px_0px_0px_#111111]">
                            <Package className="h-5 w-5 text-[#111111]" />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-700 font-medium">Total Stock:</span>
                            <span className="font-bold text-[#111111]">{totalStock} units</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-700 font-medium">Total Value:</span>
                            <span className="font-bold text-[#111111]">₹{totalValue.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      <ProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        product={selectedProduct}
        onSave={handleSave}
      />
    </div>
  );
}
