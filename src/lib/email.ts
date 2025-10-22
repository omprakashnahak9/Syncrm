// Email service for sending notifications
// Using Nodemailer with Gmail SMTP

import nodemailer from 'nodemailer';

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailParams) {
  const GMAIL_USER = process.env.GMAIL_USER;
  const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    console.warn('Gmail credentials not configured. Email not sent.');
    return { success: false, error: 'Email service not configured. Please set GMAIL_USER and GMAIL_APP_PASSWORD in .env.local' };
  }

  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD,
      },
    });

    // Send email
    const info = await transporter.sendMail({
      from: `"Inventory Alerts" <${GMAIL_USER}>`,
      to,
      subject,
      html,
    });

    console.log('Email sent:', info.messageId);
    return { success: true, data: { id: info.messageId } };
  } catch (error: any) {
    console.error('Email send error:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to send email' 
    };
  }
}

// Email templates
export const emailTemplates = {
  lowStockAlert: (productName: string, currentStock: number, threshold: number, unit: string) => ({
    subject: `⚠️ Low Stock Alert: ${productName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Low Stock Alert</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">⚠️ Low Stock Alert</h1>
          </div>
          
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">
              Your product <strong>${productName}</strong> is running low on stock and needs reordering.
            </p>
            
            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; font-size: 14px;"><strong>Current Stock:</strong> ${currentStock} ${unit}</p>
              <p style="margin: 10px 0 0 0; font-size: 14px;"><strong>Minimum Threshold:</strong> ${threshold} ${unit}</p>
            </div>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 20px;">
              <strong>Action Required:</strong> Please restock this product to avoid running out of inventory.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/inventory" 
                 style="background: #f59e0b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                View Inventory
              </a>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
            <p>This is an automated alert from your CRM Inventory Management System</p>
          </div>
        </body>
      </html>
    `
  }),

  outOfStockAlert: (productName: string, unit: string) => ({
    subject: `🚨 URGENT: Out of Stock - ${productName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Out of Stock Alert</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🚨 Out of Stock Alert</h1>
          </div>
          
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">
              <strong style="color: #ef4444;">URGENT:</strong> Your product <strong>${productName}</strong> is completely out of stock!
            </p>
            
            <div style="background: #fee2e2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; font-size: 14px;"><strong>Current Stock:</strong> 0 ${unit}</p>
              <p style="margin: 10px 0 0 0; font-size: 14px; color: #dc2626;"><strong>Status:</strong> Out of Stock</p>
            </div>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 20px;">
              <strong>Immediate Action Required:</strong> This product is unavailable for sale. Please restock immediately to avoid lost sales.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/products" 
                 style="background: #ef4444; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                Restock Now
              </a>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
            <p>This is an automated critical alert from your CRM Inventory Management System</p>
          </div>
        </body>
      </html>
    `
  }),

  overstockAlert: (productName: string, currentStock: number, maxStock: number, unit: string) => ({
    subject: `📊 Overstock Alert: ${productName}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Overstock Alert</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">📊 Overstock Alert</h1>
          </div>
          
          <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px;">
            <p style="font-size: 16px; margin-bottom: 20px;">
              Your product <strong>${productName}</strong> has exceeded the maximum stock level.
            </p>
            
            <div style="background: #e0e7ff; border-left: 4px solid #6366f1; padding: 15px; margin: 20px 0; border-radius: 4px;">
              <p style="margin: 0; font-size: 14px;"><strong>Current Stock:</strong> ${currentStock} ${unit}</p>
              <p style="margin: 10px 0 0 0; font-size: 14px;"><strong>Maximum Stock Level:</strong> ${maxStock} ${unit}</p>
            </div>
            
            <p style="font-size: 14px; color: #6b7280; margin-top: 20px;">
              <strong>Recommendation:</strong> Consider reducing future orders to optimize inventory costs and storage space.
            </p>
            
            <div style="text-align: center; margin-top: 30px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard/inventory" 
                 style="background: #6366f1; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
                View Inventory
              </a>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
            <p>This is an automated alert from your CRM Inventory Management System</p>
          </div>
        </body>
      </html>
    `
  })
};
