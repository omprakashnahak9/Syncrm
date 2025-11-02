/**
 * Order Confirmation Module
 * Handles order confirmation logic, invoice generation, and status updates
 */

import { supabaseAdmin } from './supabase';
import { sendEmail } from './email';

export interface OrderDetails {
  id: string;
  saleNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  items: Array<{
    productName: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  userId: string;
}

export interface InvoiceData {
  invoiceNumber: string;
  saleId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  items: Array<{
    productName: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  createdAt: string;
}

class OrderConfirmationService {
  /**
   * Get order details by sale ID
   */
  async getOrderDetails(saleId: string): Promise<OrderDetails | null> {
    try {
      const { data: sale, error } = await supabaseAdmin
        .from('Sale')
        .select(`
          *,
          items:SaleItem(*)
        `)
        .eq('id', saleId)
        .single();

      if (error || !sale) {
        console.error('Failed to fetch order:', error);
        return null;
      }

      return {
        id: sale.id,
        saleNumber: sale.saleNumber,
        customerName: sale.customerName,
        customerEmail: sale.customerEmail,
        customerPhone: sale.customerPhone,
        subtotal: parseFloat(sale.subtotal),
        tax: parseFloat(sale.tax || 0),
        discount: parseFloat(sale.discount || 0),
        total: parseFloat(sale.total),
        items: (sale.items || []).map((item: any) => ({
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: parseFloat(item.unitPrice),
          total: parseFloat(item.total),
        })),
        userId: sale.userId,
      };
    } catch (error) {
      console.error('Error getting order details:', error);
      return null;
    }
  }

  /**
   * Deduct inventory for confirmed order
   */
  async deductInventory(saleId: string): Promise<boolean> {
    try {
      // Get sale items
      const { data: saleItems, error } = await supabaseAdmin
        .from('SaleItem')
        .select('productId, quantity')
        .eq('saleId', saleId);

      if (error || !saleItems) {
        console.error('Failed to fetch sale items:', error);
        return false;
      }

      // Deduct stock for each product
      for (const item of saleItems) {
        if (item.productId) {
          // Get current product stock
          const { data: product } = await supabaseAdmin
            .from('Product')
            .select('stock, name')
            .eq('id', item.productId)
            .single();

          if (product) {
            const newStock = Math.max(0, (product.stock || 0) - item.quantity);
            
            // Update product stock
            const { error: updateError } = await supabaseAdmin
              .from('Product')
              .update({ stock: newStock })
              .eq('id', item.productId);

            if (updateError) {
              console.error(`Failed to update stock for product ${item.productId}:`, updateError);
            } else {
              console.log(`✓ Deducted inventory for ${product.name}: ${product.stock} -> ${newStock} (qty: ${item.quantity})`);
            }
          }
        }
      }

      return true;
    } catch (error) {
      console.error('Error deducting inventory:', error);
      return false;
    }
  }

  /**
   * Update order status to "Order Placed"
   */
  async confirmOrder(saleId: string): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('Sale')
        .update({
          orderStatus: 'Order Placed',
        })
        .eq('id', saleId);

      if (error) {
        console.error('Failed to confirm order:', error);
        return false;
      }

      console.log(`Order ${saleId} confirmed successfully with status "Order Placed"`);
      return true;
    } catch (error) {
      console.error('Error confirming order:', error);
      return false;
    }
  }

  /**
   * Update order status to "Order Cancelled"
   */
  async cancelOrder(saleId: string): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('Sale')
        .update({
          orderStatus: 'Order Cancelled',
        })
        .eq('id', saleId);

      if (error) {
        console.error('Failed to cancel order:', error);
        return false;
      }

      console.log(`Order ${saleId} cancelled successfully with status "Order Cancelled"`);
      return true;
    } catch (error) {
      console.error('Error cancelling order:', error);
      return false;
    }
  }

  /**
   * Generate invoice for confirmed order
   */
  async generateInvoice(saleId: string): Promise<InvoiceData | null> {
    try {
      const orderDetails = await this.getOrderDetails(saleId);
      if (!orderDetails) {
        console.error('Order not found for invoice generation');
        return null;
      }

      // Generate invoice number
      const { data: invoiceNumberData, error: invoiceError } = await supabaseAdmin
        .rpc('generate_invoice_number', { p_user_id: orderDetails.userId });

      if (invoiceError) {
        console.error('Failed to generate invoice number:', invoiceError);
        return null;
      }

      const invoiceNumber = invoiceNumberData as string;

      // Create invoice record
      const invoiceData: InvoiceData = {
        invoiceNumber,
        saleId: orderDetails.id,
        customerName: orderDetails.customerName,
        customerEmail: orderDetails.customerEmail,
        customerPhone: orderDetails.customerPhone,
        subtotal: orderDetails.subtotal,
        tax: orderDetails.tax,
        discount: orderDetails.discount,
        total: orderDetails.total,
        items: orderDetails.items,
        createdAt: new Date().toISOString(),
      };

      const { error: insertError } = await supabaseAdmin
        .from('Invoice')
        .insert({
          id: crypto.randomUUID(),
          saleId: orderDetails.id,
          userId: orderDetails.userId,
          invoiceNumber,
          customerName: orderDetails.customerName,
          customerEmail: orderDetails.customerEmail,
          customerPhone: orderDetails.customerPhone,
          subtotal: orderDetails.subtotal,
          tax: orderDetails.tax,
          discount: orderDetails.discount,
          total: orderDetails.total,
          createdAt: new Date().toISOString(),
        });

      if (insertError) {
        console.error('Failed to create invoice record:', insertError);
        return null;
      }

      console.log(`Invoice ${invoiceNumber} generated for order ${saleId}`);
      return invoiceData;
    } catch (error) {
      console.error('Error generating invoice:', error);
      return null;
    }
  }

  /**
   * Send invoice email to customer
   */
  async sendInvoiceEmail(invoice: InvoiceData): Promise<boolean> {
    try {
      const emailHtml = this.generateInvoiceEmailHtml(invoice);

      const emailSent = await sendEmail({
        to: invoice.customerEmail,
        subject: `Invoice ${invoice.invoiceNumber} - Order Confirmation`,
        html: emailHtml,
      });

      if (emailSent) {
        // Update invoice sent timestamp
        await supabaseAdmin
          .from('Invoice')
          .update({ sentAt: new Date().toISOString() })
          .eq('invoiceNumber', invoice.invoiceNumber);

        console.log(`Invoice email sent to ${invoice.customerEmail}`);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error sending invoice email:', error);
      return false;
    }
  }

  /**
   * Send cancellation email to customer
   */
  async sendCancellationEmail(orderDetails: OrderDetails): Promise<boolean> {
    try {
      const emailHtml = this.generateCancellationEmailHtml(orderDetails);

      const emailSent = await sendEmail({
        to: orderDetails.customerEmail,
        subject: `Order Cancelled - ${orderDetails.saleNumber}`,
        html: emailHtml,
      });

      if (emailSent) {
        console.log(`Cancellation email sent to ${orderDetails.customerEmail}`);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error sending cancellation email:', error);
      return false;
    }
  }

  /**
   * Mark invoice as sent
   */
  async markInvoiceSent(saleId: string, invoiceNumber: string): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from('Sale')
        .update({
          invoiceSentAt: new Date().toISOString(),
        })
        .eq('id', saleId);

      if (error) {
        console.error('Failed to mark invoice as sent:', error);
        return false;
      }

      console.log(`Invoice sent timestamp updated for order ${saleId}`);
      return true;
    } catch (error) {
      console.error('Error marking invoice as sent:', error);
      return false;
    }
  }

  /**
   * Process order confirmation workflow
   * This is called when customer confirms via Bland.ai (responds "Yes")
   */
  async processOrderConfirmation(saleId: string): Promise<boolean> {
    try {
      console.log(`Processing order confirmation for ${saleId}`);

      // Step 1: Update order status to "Order Placed"
      const confirmed = await this.confirmOrder(saleId);
      if (!confirmed) {
        console.error('Failed to confirm order');
        return false;
      }

      // Step 1.5: Deduct inventory for confirmed order
      const inventoryDeducted = await this.deductInventory(saleId);
      if (!inventoryDeducted) {
        console.error('Failed to deduct inventory, but continuing...');
        // Don't fail the whole process if inventory deduction fails
      }

      // Step 2: Generate invoice
      const invoice = await this.generateInvoice(saleId);
      if (!invoice) {
        console.error('Failed to generate invoice');
        return false;
      }

      // Step 3: Send confirmation email with invoice
      const emailSent = await this.sendInvoiceEmail(invoice);
      if (!emailSent) {
        console.error('Failed to send invoice email');
        return false;
      }

      // Step 4: Mark invoice as sent
      const marked = await this.markInvoiceSent(saleId, invoice.invoiceNumber);
      if (!marked) {
        console.error('Failed to mark invoice as sent');
        return false;
      }

      console.log(`Order confirmation workflow completed for ${saleId}`);
      return true;
    } catch (error) {
      console.error('Error in order confirmation workflow:', error);
      return false;
    }
  }

  /**
   * Process order cancellation workflow
   * This is called when customer declines via Bland.ai (responds "No")
   */
  async processOrderCancellation(saleId: string): Promise<boolean> {
    try {
      console.log(`Processing order cancellation for ${saleId}`);

      // Step 1: Get order details
      const orderDetails = await this.getOrderDetails(saleId);
      if (!orderDetails) {
        console.error('Order not found for cancellation');
        return false;
      }

      // Step 2: Update order status to "Order Cancelled"
      const cancelled = await this.cancelOrder(saleId);
      if (!cancelled) {
        console.error('Failed to cancel order');
        return false;
      }

      // Step 3: Send cancellation email
      const emailSent = await this.sendCancellationEmail(orderDetails);
      if (!emailSent) {
        console.error('Failed to send cancellation email');
        return false;
      }

      console.log(`Order cancellation workflow completed for ${saleId}`);
      return true;
    } catch (error) {
      console.error('Error in order cancellation workflow:', error);
      return false;
    }
  }

  /**
   * Generate HTML for cancellation email
   */
  private generateCancellationEmailHtml(order: OrderDetails): string {
    const itemsHtml = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.productName}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${item.unitPrice.toFixed(2)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">${item.total.toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Order Cancelled - ${order.saleNumber}</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">Order Cancelled</h1>
          <p style="margin: 10px 0 0 0; font-size: 18px;">${order.saleNumber}</p>
        </div>
        
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <div style="margin-bottom: 30px; padding: 20px; background: #fee2e2; border-left: 4px solid #ef4444; border-radius: 4px;">
            <p style="margin: 0; color: #991b1b; font-size: 16px;">
              <strong>✗ Order Cancelled</strong><br>
              Your order has been cancelled as per your request. No charges have been processed.
            </p>
          </div>

          <div style="margin-bottom: 30px;">
            <h2 style="color: #ef4444; margin-bottom: 10px;">Customer Details</h2>
            <p style="margin: 5px 0;"><strong>Name:</strong> ${order.customerName}</p>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${order.customerEmail}</p>
            ${order.customerPhone ? `<p style="margin: 5px 0;"><strong>Phone:</strong> ${order.customerPhone}</p>` : ''}
          </div>

          <h2 style="color: #ef4444; margin-bottom: 15px;">Cancelled Order Items</h2>
          <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden;">
            <thead>
              <tr style="background: #ef4444; color: white;">
                <th style="padding: 12px; text-align: left;">Product</th>
                <th style="padding: 12px; text-align: center;">Qty</th>
                <th style="padding: 12px; text-align: right;">Price</th>
                <th style="padding: 12px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div style="margin-top: 30px; padding: 20px; background: white; border-radius: 8px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Subtotal:</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            ${order.tax > 0 ? `
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Tax:</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            ` : ''}
            ${order.discount > 0 ? `
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px; color: #10b981;">
              <span>Discount:</span>
              <span>-${order.discount.toFixed(2)}</span>
            </div>
            ` : ''}
            <div style="display: flex; justify-content: space-between; padding-top: 15px; border-top: 2px solid #ef4444; font-size: 20px; font-weight: bold; color: #ef4444; text-decoration: line-through;">
              <span>Total:</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>

          <div style="margin-top: 30px; padding: 20px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
            <p style="margin: 0; color: #92400e;">
              <strong>Need to place a new order?</strong><br>
              If you cancelled by mistake or would like to place a new order, please contact our support team or visit our store.
            </p>
          </div>

          <div style="margin-top: 30px; text-align: center; color: #666; font-size: 14px;">
            <p>If you have any questions about this cancellation, please contact our support team.</p>
            <p style="margin-top: 20px;">We hope to serve you again soon!</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate HTML for invoice email
   */
  private generateInvoiceEmailHtml(invoice: InvoiceData): string {
    const itemsHtml = invoice.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.productName}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${item.unitPrice.toFixed(2)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">$${item.total.toFixed(2)}</td>
        </tr>
      `
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice ${invoice.invoiceNumber}</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">Invoice</h1>
          <p style="margin: 10px 0 0 0; font-size: 18px;">${invoice.invoiceNumber}</p>
        </div>
        
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <div style="margin-bottom: 30px;">
            <h2 style="color: #667eea; margin-bottom: 10px;">Customer Details</h2>
            <p style="margin: 5px 0;"><strong>Name:</strong> ${invoice.customerName}</p>
            <p style="margin: 5px 0;"><strong>Email:</strong> ${invoice.customerEmail}</p>
            ${invoice.customerPhone ? `<p style="margin: 5px 0;"><strong>Phone:</strong> ${invoice.customerPhone}</p>` : ''}
            <p style="margin: 5px 0;"><strong>Date:</strong> ${new Date(invoice.createdAt).toLocaleDateString()}</p>
          </div>

          <h2 style="color: #667eea; margin-bottom: 15px;">Order Items</h2>
          <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden;">
            <thead>
              <tr style="background: #667eea; color: white;">
                <th style="padding: 12px; text-align: left;">Product</th>
                <th style="padding: 12px; text-align: center;">Qty</th>
                <th style="padding: 12px; text-align: right;">Price</th>
                <th style="padding: 12px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div style="margin-top: 30px; padding: 20px; background: white; border-radius: 8px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Subtotal:</span>
              <span>$${invoice.subtotal.toFixed(2)}</span>
            </div>
            ${invoice.tax > 0 ? `
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Tax:</span>
              <span>$${invoice.tax.toFixed(2)}</span>
            </div>
            ` : ''}
            ${invoice.discount > 0 ? `
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px; color: #10b981;">
              <span>Discount:</span>
              <span>-$${invoice.discount.toFixed(2)}</span>
            </div>
            ` : ''}
            <div style="display: flex; justify-content: space-between; padding-top: 15px; border-top: 2px solid #667eea; font-size: 20px; font-weight: bold; color: #667eea;">
              <span>Total:</span>
              <span>$${invoice.total.toFixed(2)}</span>
            </div>
          </div>

          <div style="margin-top: 30px; padding: 20px; background: #e0e7ff; border-left: 4px solid #667eea; border-radius: 4px;">
            <p style="margin: 0; color: #4c51bf;">
              <strong>✓ Order Confirmed!</strong><br>
              Thank you for your order. Your payment has been processed successfully.
            </p>
          </div>

          <div style="margin-top: 30px; text-align: center; color: #666; font-size: 14px;">
            <p>If you have any questions, please contact our support team.</p>
            <p style="margin-top: 20px;">Thank you for your business!</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

// Export singleton instance
export const orderConfirmationService = new OrderConfirmationService();
