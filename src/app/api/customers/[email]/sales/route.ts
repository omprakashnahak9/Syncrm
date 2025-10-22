import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ email: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { email } = await context.params;
    const decodedEmail = decodeURIComponent(email);

    // Fetch all sales for this customer
    const { data: sales, error } = await supabaseAdmin
      .from("Sale")
      .select(`
        *,
        items:SaleItem(*)
      `)
      .eq("userId", session.user.id)
      .eq("customerEmail", decodedEmail)
      .order("createdAt", { ascending: false });

    if (error) throw error;

    // Calculate customer statistics
    const totalSpent = sales?.reduce((sum, sale) => sum + parseFloat(sale.total.toString()), 0) || 0;
    const totalOrders = sales?.length || 0;
    const averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;

    return NextResponse.json({
      sales: sales || [],
      statistics: {
        totalSpent,
        totalOrders,
        averageOrderValue,
        lastPurchaseDate: sales?.[0]?.createdAt || null,
      },
    });
  } catch (error: any) {
    console.error("Error fetching customer sales:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch customer sales" },
      { status: 500 }
    );
  }
}
