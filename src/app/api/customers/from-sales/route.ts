import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch all sales to extract unique customers
    const { data: sales, error } = await supabaseAdmin
      .from("Sale")
      .select("*")
      .eq("userId", session.user.id)
      .order("createdAt", { ascending: false });

    if (error) throw error;

    // Group sales by customer email to create customer records
    const customerMap = new Map();

    sales?.forEach((sale) => {
      const email = sale.customerEmail;
      
      if (!customerMap.has(email)) {
        customerMap.set(email, {
          email,
          name: sale.customerName,
          phone: sale.customerPhone,
          totalSpent: 0,
          totalOrders: 0,
          lastPurchase: sale.createdAt,
          firstPurchase: sale.createdAt,
        });
      }

      const customer = customerMap.get(email);
      customer.totalSpent += parseFloat(sale.total.toString());
      customer.totalOrders += 1;
      
      // Update last purchase if this sale is more recent
      if (new Date(sale.createdAt) > new Date(customer.lastPurchase)) {
        customer.lastPurchase = sale.createdAt;
      }
      
      // Update first purchase if this sale is older
      if (new Date(sale.createdAt) < new Date(customer.firstPurchase)) {
        customer.firstPurchase = sale.createdAt;
      }
    });

    // Convert map to array
    const customers = Array.from(customerMap.values()).map((customer, index) => ({
      id: `customer-${index}`,
      customerNumber: `CUST-${customer.email.substring(0, 6).toUpperCase()}`,
      fullName: customer.name,
      email: customer.email,
      phone: customer.phone || "",
      company: "",
      location: "N/A",
      status: "active" as const,
      totalValue: customer.totalSpent,
      totalSpent: customer.totalSpent,
      dateJoined: customer.firstPurchase,
      lastContact: customer.lastPurchase,
      lastPurchase: customer.lastPurchase,
      totalOrders: customer.totalOrders,
      avatar: `/avatars/avatar-${(index % 5) + 1}.png`,
    }));

    return NextResponse.json({
      success: true,
      customers,
    });
  } catch (error: any) {
    console.error("Error fetching customers from sales:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch customers" },
      { status: 500 }
    );
  }
}
