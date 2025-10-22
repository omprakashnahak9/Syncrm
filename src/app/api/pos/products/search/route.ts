import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q") || "";

    let dbQuery = supabaseAdmin
      .from("Product")
      .select("*")
      .eq("userId", session.user.id)
      .gt("stock", 0)
      .order("name");

    if (query) {
      dbQuery = dbQuery.or(`name.ilike.%${query}%,sku.ilike.%${query}%`);
    }

    const { data: products, error } = await dbQuery.limit(20);

    if (error) throw error;

    return NextResponse.json({ products });
  } catch (error: any) {
    console.error("Error searching products:", error);
    return NextResponse.json(
      { error: error.message || "Failed to search products" },
      { status: 500 }
    );
  }
}
