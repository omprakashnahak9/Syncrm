/**
 * Order Calling Module
 * Handles Bland.ai voice calls for order confirmation
 */

import { blandAI, BlandAICallRequest } from './bland-ai';
import { supabaseAdmin } from './supabase';
import { orderConfirmationService } from './order-confirmation';

export interface OrderCallRequest {
  saleId: string;
  customerName: string;
  customerPhone: string;
  orderNumber: string;
  orderTotal: number;
  userId: string;
}

export interface OrderCallResult {
  success: boolean;
  callId?: string;
  message: string;
}

class OrderCallingService {
  /**
   * Initiate order confirmation call via Bland.ai
   */
  async initiateOrderConfirmationCall(
    request: OrderCallRequest
  ): Promise<OrderCallResult> {
    try {
      // Validate phone number
      if (!request.customerPhone || request.customerPhone.length < 10) {
        return {
          success: false,
          message: 'Invalid phone number',
        };
      }

      // Format phone number (ensure it starts with +)
      const phoneNumber = this.formatPhoneNumber(request.customerPhone);

      // Create the AI task/prompt for order confirmation
      const task = this.generateOrderConfirmationTask(
        request.customerName,
        request.orderNumber,
        request.orderTotal
      );

      // Get webhook URL for callbacks
      const webhookUrl = this.getWebhookUrl();

      // Prepare Bland.ai call request with multilanguage support
      const callRequest: BlandAICallRequest = {
        phone_number: phoneNumber,
        task: task,
        voice: 'maya', // Professional female voice
        language: 'babel', // Enable automatic language detection and switching
        model: 'enhanced',
        max_duration: 5, // 5 minutes max
        answered_by_enabled: true,
        wait_for_greeting: true,
        record: true,
        amd: true, // Answering machine detection
        interruption_threshold: 100,
        voice_settings: {
          speed: 1.0,
          stability: 0.8,
          similarity_boost: 0.75,
        },
        // Only include webhook if HTTPS is available
        ...(webhookUrl && { webhook: webhookUrl }),
        metadata: {
          saleId: request.saleId,
          userId: request.userId,
          orderNumber: request.orderNumber,
          callType: 'order_confirmation',
        },
      };

      // Initiate the call
      const response = await blandAI.initiateCall(callRequest);

      if (!response.call_id) {
        return {
          success: false,
          message: 'Failed to initiate call - no call ID returned',
        };
      }

      // Store call record in database
      await this.createCallRecord({
        saleId: request.saleId,
        userId: request.userId,
        callId: response.call_id,
        phoneNumber: phoneNumber,
        customerName: request.customerName,
      });

      // Update sale with call ID
      await supabaseAdmin
        .from('Sale')
        .update({
          confirmationCallId: response.call_id,
          confirmationCallStatus: 'initiated',
        })
        .eq('id', request.saleId);

      console.log(`Order confirmation call initiated: ${response.call_id}`);

      return {
        success: true,
        callId: response.call_id,
        message: 'Order confirmation call initiated successfully',
      };
    } catch (error: any) {
      console.error('Error initiating order confirmation call:', error);
      return {
        success: false,
        message: error.message || 'Failed to initiate call',
      };
    }
  }

  /**
   * Process call completion and customer response
   */
  async processCallCompletion(
    callId: string,
    confirmed: boolean,
    transcript?: any,
    recordingUrl?: string,
    callDuration?: number
  ): Promise<boolean> {
    try {
      // Get call record
      const { data: callRecord, error } = await supabaseAdmin
        .from('OrderConfirmationCall')
        .select('*')
        .eq('callId', callId)
        .single();

      if (error || !callRecord) {
        console.error('Call record not found:', callId);
        return false;
      }

      // Update call record
      await supabaseAdmin
        .from('OrderConfirmationCall')
        .update({
          callStatus: 'completed',
          confirmed: confirmed,
          customerResponse: confirmed ? 'yes' : 'no',
          transcript: transcript,
          recordingUrl: recordingUrl,
          callDuration: callDuration,
          updatedAt: new Date().toISOString(),
        })
        .eq('callId', callId);

      // Update sale status
      await supabaseAdmin
        .from('Sale')
        .update({
          confirmationCallStatus: 'completed',
        })
        .eq('confirmationCallId', callId);

      if (confirmed) {
        // Customer confirmed - trigger order confirmation workflow
        console.log(`Customer confirmed order for sale ${callRecord.saleId}`);
        const success = await orderConfirmationService.processOrderConfirmation(
          callRecord.saleId
        );

        if (success) {
          console.log(`Order confirmation workflow completed for ${callRecord.saleId}`);
        } else {
          console.error(`Order confirmation workflow failed for ${callRecord.saleId}`);
        }

        return success;
      } else {
        // Customer declined - mark order as cancelled and send cancellation email
        console.log(`Customer declined order for sale ${callRecord.saleId}`);
        const success = await orderConfirmationService.processOrderCancellation(
          callRecord.saleId
        );

        if (success) {
          console.log(`Order cancellation workflow completed for ${callRecord.saleId}`);
        } else {
          console.error(`Order cancellation workflow failed for ${callRecord.saleId}`);
        }

        return success;
      }
    } catch (error) {
      console.error('Error processing call completion:', error);
      return false;
    }
  }

  /**
   * Create call record in database
   */
  private async createCallRecord(data: {
    saleId: string;
    userId: string;
    callId: string;
    phoneNumber: string;
    customerName: string;
  }): Promise<void> {
    try {
      await supabaseAdmin.from('OrderConfirmationCall').insert({
        id: crypto.randomUUID(),
        saleId: data.saleId,
        userId: data.userId,
        callId: data.callId,
        phoneNumber: data.phoneNumber,
        customerName: data.customerName,
        callStatus: 'initiated',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error creating call record:', error);
      throw error;
    }
  }

  /**
   * Generate AI task for order confirmation with multilanguage support
   */
  private generateOrderConfirmationTask(
    customerName: string,
    orderNumber: string,
    orderTotal: number
  ): string {
    return `You are a friendly customer service representative calling to confirm an order.

Your task:
1. Greet the customer by name: "${customerName}"
2. Introduce yourself: "Hi ${customerName}, this is an automated call from our store to confirm your recent order."
3. Provide order details: "Your order number is ${orderNumber} with a total amount of $${orderTotal.toFixed(2)}."
4. Ask for confirmation: "Can you please confirm this order by saying 'yes' or 'confirm'?"
5. Listen carefully to their response
6. If they say YES, CONFIRM, or any positive affirmation (yes/haan/sí/oui in any language):
   - Thank them: "Great! Your order is confirmed. You will receive an invoice via email shortly."
   - End the call politely
7. If they say NO, CANCEL, or any negative response (no/nahi/non in any language):
   - Acknowledge: "I understand. Your order will be cancelled. Thank you for letting us know."
   - End the call politely
8. If they're unsure or have questions:
   - Be helpful: "If you have any questions, please contact our customer service. For now, should I confirm or cancel this order?"
   - Wait for their decision

Important:
- Be polite and professional
- Speak clearly and at a moderate pace
- Listen carefully to their response
- The key words to listen for are: YES, CONFIRM, NO, CANCEL
- Keep the call brief and focused on order confirmation
- End the call after getting a clear response

Remember: Your goal is to get a clear YES or NO answer about the order confirmation.`;
  }

  /**
   * Format phone number to E.164 format
   */
  private formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, '');

    // If it doesn't start with country code, assume US (+1)
    if (!cleaned.startsWith('1') && cleaned.length === 10) {
      cleaned = '1' + cleaned;
    }

    // Add + prefix
    return '+' + cleaned;
  }

  /**
   * Get webhook URL for Bland.ai callbacks
   * Returns undefined if not HTTPS (development mode)
   */
  private getWebhookUrl(): string | undefined {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const webhookUrl = `${baseUrl}/api/orders/confirmation-webhook`;
    
    // Bland.ai requires HTTPS for webhooks
    // In development (http://localhost), skip webhook
    if (!webhookUrl.startsWith('https://')) {
      console.log('⚠️  Webhook disabled (requires HTTPS). Use ngrok for local webhook testing.');
      return undefined;
    }
    
    return webhookUrl;
  }

  /**
   * Get call status from Bland.ai
   */
  async getCallStatus(callId: string) {
    try {
      return await blandAI.getCallStatus(callId);
    } catch (error) {
      console.error('Error getting call status:', error);
      return null;
    }
  }

  /**
   * Sync call status from Bland.ai to database
   */
  async syncCallStatus(callId: string): Promise<boolean> {
    try {
      const status = await this.getCallStatus(callId);
      if (!status) return false;

      await supabaseAdmin
        .from('OrderConfirmationCall')
        .update({
          callStatus: status.status,
          transcript: status.transcript,
          recordingUrl: status.recording_url,
          callDuration: status.call_length,
          updatedAt: new Date().toISOString(),
        })
        .eq('callId', callId);

      return true;
    } catch (error) {
      console.error('Error syncing call status:', error);
      return false;
    }
  }
}

// Export singleton instance
export const orderCallingService = new OrderCallingService();
