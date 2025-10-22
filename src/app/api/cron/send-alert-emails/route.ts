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
            emailContent = emailTemplates.lowStockAlert(
              product.name,
              product.stock,
              product.minThreshold || 20,
              product.unit
            );
            break;
          
          case 'out_of_stock':
            emailContent = emailTemplates.outOfStockAlert(
              product.name,
              product.unit
            );
            break;
          
          case 'overstock':
            const { data: stockData } = await supabaseAdmin
              .from('InventoryStock')
              .select('maxStockLevel')
              .eq('productId', alert.productId)
              .single();
            
            emailContent = emailTemplates.overstockAlert(
              product.name,
              product.stock,
              stockData?.maxStockLevel || 1000,
              product.unit
            );
            break;
          
          default:
            console.warn(`Unknown alert type: ${alert.alertType}`);
            errorCount++;
            continue;
        }

        // Send email
        const emailResult = await sendEmail({
          to: user.email,
          subject: emailContent.subject,
          html: emailContent.html
        });

        if (emailResult.success) {
          // Mark as sent
          await supabaseAdmin
            .from('InventoryAlert')
            .update({
              emailSent: true,
              emailSentAt: new Date().toISOString()
            })
            .eq('id', alert.id);
          
          successCount++;
        } else {
          // Mark error
          await supabaseAdmin
            .from('InventoryAlert')
            .update({
              emailError: emailResult.error
            })
            .eq('id', alert.id);
          
          errorCount++;
          errors.push({
            alertId: alert.id,
            error: emailResult.error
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
