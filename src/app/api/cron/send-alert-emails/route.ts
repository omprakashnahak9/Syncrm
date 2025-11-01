import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { sendEmail, emailTemplates } from "@/lib/email"

// This endpoint should be called periodically (every 5-10 minutes)
// You can use Vercel Cron Jobs or any external cron service

export async function GET(request: NextRequest) {
  try {
    // Optional: Add authentication for cron job
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Get all unsent alerts
    const { data: alerts, error: alertsError } = await supabaseAdmin
      .from('InventoryAlert')
      .select(`
        *,
        product:Product(name, stock, unit, minThreshold, userId),
        location:InventoryLocation(name)
      `)
      .eq('emailSent', false)
      .eq('isResolved', false)
      .order('createdAt', { ascending: true })
      .limit(50); // Process 50 alerts at a time

    if (alertsError) {
      console.error('Error fetching alerts:', alertsError);
      return NextResponse.json(
        { error: "Failed to fetch alerts" },
        { status: 500 }
      )
    }

    if (!alerts || alerts.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No alerts to process",
        processed: 0
      })
    }

    let successCount = 0;
    let errorCount = 0;
    const errors: any[] = [];

    // Process each alert
    for (const alert of alerts) {
      try {
        // Get user email
        const { data: user } = await supabaseAdmin
          .from('User')
          .select('email')
          .eq('id', alert.product.userId)
          .single();

        if (!user?.email) {
          console.warn(`No email found for user ${alert.product.userId}`);
          errorCount++;
          continue;
        }

        // Prepare email content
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
            console.warn(`Unknown alert type: ${alert.alertType}`);
            errorCount++;
            continue;
        }

        // Send email
        try {
          const emailResult = await sendEmail({
            to: user.email,
            subject: emailContent.subject,
            html: emailContent.html
          });

          // Mark as sent
          await supabaseAdmin
            .from('InventoryAlert')
            .update({
              emailSent: true,
              emailSentAt: new Date().toISOString()
            })
            .eq('id', alert.id);
          
          successCount++;
        } catch (emailError: any) {
          // Mark error
          await supabaseAdmin
            .from('InventoryAlert')
            .update({
              emailError: emailError.message
            })
            .eq('id', alert.id);
          
          errorCount++;
          errors.push({
            alertId: alert.id,
            error: emailError.message
          });
        }

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error: any) {
        console.error(`Error processing alert ${alert.id}:`, error);
        errorCount++;
        errors.push({
          alertId: alert.id,
          error: error.message
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${alerts.length} alerts`,
      successCount,
      errorCount,
      errors: errors.length > 0 ? errors : undefined
    })

  } catch (error) {
    console.error("Cron job error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// Also allow POST for manual triggering
export async function POST(request: NextRequest) {
  return GET(request);
}
