import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { orderCallingService } from "@/lib/order-calling";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user;

    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const paymentMethod = searchParams.get("paymentMethod");

    let query = supabaseAdmin
      .from("Sale")
      .select(`
        *,
        items:SaleItem(*)
      `)
      .eq("userId", user.id)
      .order("createdAt", { ascending: false });

    if (startDate) {
      query = query.gte("createdAt", startDate);
    }
    if (endDate) {
      query = query.lte("createdAt", endDate);
    }
    if (paymentMethod) {
      query = query.eq("paymentMethod", paymentMethod);
    }

    const { data: sales, error } = await query;

    if (error) throw error;

    return NextResponse.json({ sales });
  } catch (error: any) {
    console.error("Error fetching sales:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch sales" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user;

    const body = await request.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      items,
      subtotal,
      tax,
      discount,
      total,
      paymentMethod,
      paymentStatus,
      notes,
    } = body;

    // Validate required fields
    if (!customerName || !customerName.trim()) {
      return NextResponse.json(
        { error: "Customer name is required" },
        { status: 400 }
      );
    }

    if (!customerEmail || !customerEmail.trim()) {
      return NextResponse.json(
        { error: "Customer email is required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(customerEmail)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    // Validate items
    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "At least one item is required" },
        { status: 400 }
      );
    }

    // Generate sale number
    const { data: saleNumberData, error: saleNumberError } = await supabaseAdmin
      .rpc("generate_sale_number", { p_user_id: user.id });

    if (saleNumberError) throw saleNumberError;

    // Create sale with initial status "Order Created"
    const { data: sale, error: saleError } = await supabaseAdmin
      .from("Sale")
      .insert({
        userId: user.id,
        saleNumber: saleNumberData,
        customerName,
        customerPhone,
        customerEmail,
        subtotal,
        tax: tax || 0,
        discount: discount || 0,
        total,
        paymentMethod: paymentMethod || "cash",
        paymentStatus: paymentStatus || "paid",
        orderStatus: "Order Created",
        notes,
        createdBy: user.email,
      })
      .select()
      .single();

    if (saleError) throw saleError;

    // Create sale items
    const saleItems = items.map((item: any) => ({
      saleId: sale.id,
      productId: item.productId,
      productName: item.productName,
      productSku: item.productSku,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      discount: item.discount || 0,
      total: item.total,
    }));

    const { error: itemsError } = await supabaseAdmin
      .from("SaleItem")
      .insert(saleItems);

    if (itemsError) throw itemsError;

    // Note: Inventory will be deducted when order status changes to "Order Placed"
    // (after customer confirms via phone call)

    // Fetch complete sale with items
    const { data: completeSale, error: fetchError } = await supabaseAdmin
      .from("Sale")
      .select(`
        *,
        items:SaleItem(*)
      `)
      .eq("id", sale.id)
      .single();

    if (fetchError) throw fetchError;

    // Automatically initiate order confirmation call if phone number is provided
    if (customerPhone && customerPhone.trim()) {
      try {
        console.log(`Initiating order confirmation call for sale ${sale.id}`);
        
        const callResult = await orderCallingService.initiateOrderConfirmationCall({
          saleId: sale.id,
          customerName,
          customerPhone,
          orderNumber: saleNumberData,
          orderTotal: parseFloat(total),
          userId: user.id,
        });

        if (callResult.success) {
          console.log(`Order confirmation call initiated: ${callResult.callId}`);
        } else {
          console.error(`Failed to initiate order confirmation call: ${callResult.message}`);
        }
      } catch (callError) {
        // Don't fail the sale creation if call initiation fails
        console.error('Error initiating order confirmation call:', callError);
      }
    }

    return NextResponse.json({ sale: completeSale }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating sale:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create sale" },
      { status: 500 }
    );
  }
}
