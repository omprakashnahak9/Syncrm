"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus } from "lucide-react";
import { usePOS } from "../hooks/use-pos";

interface ProductSearchProps {
  onAddToCart: (product: any) => void;
}

export function ProductSearch({ onAddToCart }: ProductSearchProps) {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { searchProducts } = usePOS();

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim()) {
        setLoading(true);
        const results = await searchProducts(query);
        setProducts(results);
        setLoading(false);
      } else {
        setProducts([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, searchProducts]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search products by name or SKU..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading && (
        <div className="text-center text-sm text-muted-foreground">
          Searching...
        </div>
      )}

      {!loading && products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-auto">
          {products.map((product) => (
            <div
              key={product.id}
              className="border rounded-lg p-3 hover:border-primary transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-muted-foreground">{product.sku}</p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onAddToCart(product)}
                  disabled={product.stock <= 0}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-primary">
                  ₹{product.price.toFixed(2)}
                </span>
                <span className={product.stock > 0 ? "text-green-600" : "text-red-600"}>
                  Stock: {product.stock}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && query && products.length === 0 && (
        <div className="text-center text-sm text-muted-foreground">
          No products found
        </div>
      )}
    </div>
  );
}
