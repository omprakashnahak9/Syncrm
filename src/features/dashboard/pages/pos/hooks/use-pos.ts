import { useState, useCallback } from "react";
import { toast } from "sonner";

export interface CartItem {
  productId: string;
  productName: string;
  productSku: string;
  unitPrice: number;
  quantity: number;
  discount: number;
  total: number;
  stock: number;
}

export interface Sale {
  id: string;
  saleNumber: string;
  customerName: string;
  customerPhone?: string;
  customerEmail: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  notes?: string;
  createdAt: string;
  items: any[];
}

export function usePOS() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(false);

  const addToCart = useCallback((product: any) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      
      if (existing) {
        if (existing.quantity >= existing.stock) {
          toast.error("Cannot add more than available stock");
          return prev;
        }
        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                total: (item.quantity + 1) * item.unitPrice - item.discount,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          productSku: product.sku,
          unitPrice: product.price,
          quantity: 1,
          discount: 0,
          total: product.price,
          stock: product.stock,
        },
      ];
    });
  }, []);

  const updateCartItem = useCallback((productId: string, updates: Partial<CartItem>) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.productId === productId) {
          const updated = { ...item, ...updates };
          if (updated.quantity > updated.stock) {
            toast.error("Cannot exceed available stock");
            return item;
          }
          updated.total = updated.quantity * updated.unitPrice - updated.discount;
          return updated;
        }
        return item;
      })
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const calculateTotals = useCallback(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    return {
      subtotal,
      itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [cart]);

  const createSale = useCallback(
    async (saleData: {
      customerName: string;
      customerPhone?: string;
      customerEmail: string;
      tax: number;
      discount: number;
      paymentMethod: string;
      paymentStatus: string;
      notes?: string;
    }) => {
      if (cart.length === 0) {
        toast.error("Cart is empty");
        return null;
      }

      // Validate required fields
      if (!saleData.customerName || !saleData.customerName.trim()) {
        toast.error("Customer name is required");
        return null;
      }

      if (!saleData.customerEmail || !saleData.customerEmail.trim()) {
        toast.error("Customer email is required");
        return null;
      }

      setLoading(true);
      try {
        const { subtotal } = calculateTotals();
        const total = subtotal + saleData.tax - saleData.discount;

        const response = await fetch("/api/pos/sales", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...saleData,
            items: cart,
            subtotal,
            total,
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Failed to create sale");
        }

        const { sale } = await response.json();
        toast.success("Sale completed successfully!");
        clearCart();
        return sale;
      } catch (error: any) {
        console.error("Error creating sale:", error);
        toast.error(error.message || "Failed to create sale");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [cart, calculateTotals, clearCart]
  );

  const fetchSales = useCallback(async (filters?: {
    startDate?: string;
    endDate?: string;
    paymentMethod?: string;
  }) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters?.startDate) params.append("startDate", filters.startDate);
      if (filters?.endDate) params.append("endDate", filters.endDate);
      if (filters?.paymentMethod) params.append("paymentMethod", filters.paymentMethod);

      const response = await fetch(`/api/pos/sales?${params}`);
      if (!response.ok) throw new Error("Failed to fetch sales");

      const { sales } = await response.json();
      setSales(sales);
    } catch (error: any) {
      console.error("Error fetching sales:", error);
      toast.error("Failed to fetch sales");
    } finally {
      setLoading(false);
    }
  }, []);

  const searchProducts = useCallback(async (query: string) => {
    try {
      const response = await fetch(`/api/pos/products/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error("Failed to search products");

      const { products } = await response.json();
      return products;
    } catch (error: any) {
      console.error("Error searching products:", error);
      toast.error("Failed to search products");
      return [];
    }
  }, []);

  return {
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
    searchProducts,
  };
}
