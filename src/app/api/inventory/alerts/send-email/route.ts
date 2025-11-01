import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { sendEmail, emailTemplates } from "@/lib/email"

// POST - Send email for inventory alert
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { alertId } = body

    if (!alertId) {
      return NextResponse.json(
        { error: "Alert ID is required" },
        { status: 400 }
      )
    }

    // Get alert details with product information
    const { data: alert, error: alertError } = await supabaseAdmin
      .from('InventoryAlert')
      .select(`
        *,
        product:Product(name, stock, unit, minThreshold),
        location:InventoryLocation(name)
      `)
      .eq('id', alertId)
      .eq('userId', session.user.id)
      .single()

    if (alertError || !alert) {
      return NextResponse.json(
        { error: "Alert not found" },
        { status: 404 }
      )
    }

    // Get user email
    const userEmail = session.user.email
    if (!userEmail) {
      return NextResponse.json(
        { error: "User email not found" },
        { status: 400 }
      )
    }

    // Prepare email based on alert type
    let emailContent;
    const product = alert.product;

    switch (alert.alertType) {
      case 'low_stock':
      case 'out_of_stock':
      case 'overstock':
        emailContent = emailTemplates.inventoryAlert({
          productName: product.name,
          currentStock: product.stock,
          minStock: product.minThreshold || 20,
          sku: product.unit || 'N/A'
        });
        break;
      
      default:
        return NextResponse.json(
          { error: "Unknown alert type" },
          { status: 400 }
        );
    }

    // Send email
    try {
      await sendEmail({
        to: userEmail,
        subject: emailContent.subject,
        html: emailContent.html
      });

      return NextResponse.json({
        success: true,
        message: "Alert email sent successfully"
      })
    } catch (emailError: any) {
      return NextResponse.json(
        { error: emailError.message || "Failed to send email" },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error("Send alert email error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
