import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

// GET - Fetch all sales as orders
export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status"); // 'pending' or 'completed'

    let query = supabaseAdmin
      .from("Sale")
      .select(`
        *,
        items:SaleItem(*)
      `)
      .eq("userId", session.user.id)
      .order("createdAt", { ascending: false });

    // Filter by payment status if provided
    if (status === "pending") {
      query = query.eq("paymentStatus", "pending");
    } else if (status === "completed") {
      query = query.eq("paymentStatus", "paid");
    }

    const { data: sales, error } = await query;

    if (error) throw error;

    // Transform sales to order format
    const orders = (sales || []).map((sale) => ({
      id: sale.id,
      orderNumber: sale.saleNumber,
      customerName: sale.customerName,
      customerEmail: sale.customerEmail,
      customerPhone: sale.customerPhone,
      items: sale.items || [],
      itemCount: sale.items?.length || 0,
      subtotal: sale.subtotal,
      tax: sale.tax,
      discount: sale.discount,
      total: sale.total,
      paymentMethod: sale.paymentMethod,
      paymentStatus: sale.paymentStatus,
      // Use orderStatus for order confirmation status, fallback to payment status
      status: sale.orderStatus || (sale.paymentStatus === "paid" ? "completed" : "pending"),
      orderStatus: sale.orderStatus,
      confirmationCallId: sale.confirmationCallId,
      confirmationCallStatus: sale.confirmationCallStatus,
      notes: sale.notes,
      createdAt: sale.createdAt,
    }));

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error: any) {
    console.error("Orders API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
