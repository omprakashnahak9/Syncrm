import nodemailer from 'nodemailer';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
};

interface SendFollowUpEmailParams {
  to: string;
  clientName: string;
  summary: string;
  nextSteps?: string;
  callDate: string;
  companyName?: string;
  transcript?: Array<{
    speaker?: string;
    user?: string;
    text: string;
  }>;
  meeting?: {
    scheduledAt: Date;
    meetLink: string;
    duration: number;
    purpose?: string;
  };
}

// Generate personalized email using Gemini AI
async function generatePersonalizedEmail(params: SendFollowUpEmailParams): Promise<{ subject: string; body: string }> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: 'models/gemini-2.5-flash' });

  const transcriptText = params.transcript
    ? params.transcript
        .map(entry => {
          const speaker = entry.speaker || entry.user || 'unknown';
          const isAI = speaker === 'ai' || speaker === 'assistant';
          return `${isAI ? 'Us' : params.clientName}: ${entry.text}`;
        })
        .join('\n')
    : '';

  const meetingInfo = params.meeting
    ? `\n\nSCHEDULED MEETING:
Date & Time: ${params.meeting.scheduledAt.toLocaleString('en-US', { 
  weekday: 'long', 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric', 
  hour: 'numeric', 
  minute: '2-digit',
  timeZoneName: 'short'
})}
Duration: ${params.meeting.duration} minutes
Google Meet Link: ${params.meeting.meetLink}
${params.meeting.purpose ? `Purpose: ${params.meeting.purpose}` : ''}`
    : '';

  const prompt = `You are writing a personalized follow-up email from ${params.companyName || 'our company'} to ${params.clientName} after a phone conversation on ${params.callDate}.

CONVERSATION SUMMARY:
${params.summary}

${transcriptText ? `CONVERSATION TRANSCRIPT:\n${transcriptText}\n\n` : ''}${params.nextSteps ? `NEXT STEPS DISCUSSED:\n${params.nextSteps}\n\n` : ''}${meetingInfo}

Write a warm, personalized follow-up email that:
1. Sounds natural and conversational (like a real person wrote it, not a template)
2. References specific points from the conversation naturally
3. Is friendly but professional
4. Keeps it concise (2-3 short paragraphs max)
5. Mentions next steps naturally if they exist, but don't force it
${params.meeting ? '6. Naturally mentions the scheduled meeting with excitement and includes the meeting details' : '6. Ends with a warm, casual sign-off'}
7. DON'T include formal sections like "Conversation Summary" or "Next Steps" - just write naturally
8. DON'T use bullet points or numbered lists - write in flowing paragraphs
9. Make it feel personal, like you're writing to a friend
${params.meeting ? '10. The meeting details should be woven into the conversation naturally, not as a separate section' : ''}

Return ONLY a JSON object with this exact format:
{
  "subject": "A natural, friendly subject line (no 'Re:' or 'Follow-up:')",
  "body": "The email body as plain text with natural paragraph breaks using \\n\\n"
}

Do not include any markdown, HTML, or formatting. Just natural, conversational text.`;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response.text();
    
    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse AI response');
    }
    
    const emailContent = JSON.parse(jsonMatch[0]);
    return emailContent;
  } catch (error) {
    console.error('Error generating personalized email:', error);
    // Fallback to simple template
    return {
      subject: `Great speaking with you, ${params.clientName}!`,
      body: `Hi ${params.clientName},\n\n${params.summary}\n\n${params.nextSteps ? `As we discussed, here are the next steps:\n${params.nextSteps}\n\n` : ''}Feel free to reach out if you have any questions!\n\nBest,\n${params.companyName || 'The Team'}`
    };
  }
}

export async function sendFollowUpEmail(params: SendFollowUpEmailParams) {
  const { to, clientName, companyName = 'Bytix' } = params;
  const transporter = createTransporter();

  // Generate personalized email using Gemini AI
  console.log('🤖 Generating personalized email with Gemini AI...');
  const { subject, body } = await generatePersonalizedEmail(params);
  console.log('✅ Email generated:', { subject });

  // Convert plain text body to HTML with proper formatting
  const htmlBody = body
    .split('\n\n')
    .map(para => `<p style="margin: 0 0 16px 0; color: #333333; font-size: 15px; line-height: 1.7;">${para.replace(/\n/g, '<br>')}</p>`)
    .join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td align="center" style="padding: 40px 20px;">
            <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
              <!-- Header -->
              <tr>
                <td style="padding: 30px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                  <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 600; letter-spacing: -0.5px;">
                    ${companyName}
                  </h1>
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="padding: 40px;">
                  ${htmlBody}
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td style="padding: 20px 40px; background-color: #f8f9fa; border-top: 1px solid #e9ecef;">
                  <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5; text-align: center;">
                    ${companyName} • ${new Date().getFullYear()}
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"${companyName}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text: body,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

// Test email configuration
export async function testEmailConfig() {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    return { success: true, message: 'Email configuration is valid' };
  } catch (error) {
    console.error('Email configuration error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

// Generic sendEmail function for other use cases
export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: `"${process.env.COMPANY_NAME || 'Bytix'}" <${process.env.SMTP_USER}>`,
    to: options.to,
    subject: options.subject,
    text: options.text || '',
    html: options.html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

// Email templates for various use cases
export const emailTemplates = {
  inventoryAlert: (params: {
    productName: string;
    currentStock: number;
    minStock: number;
    sku: string;
  }) => ({
    subject: `⚠️ Low Stock Alert: ${params.productName}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td align="center" style="padding: 40px 20px;">
              <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <tr>
                  <td style="padding: 30px 40px; background: linear-gradient(135deg, #f59e0b 0%, #dc2626 100%);">
                    <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 600;">
                      ⚠️ Low Stock Alert
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px;">
                    <p style="margin: 0 0 16px 0; color: #333333; font-size: 15px; line-height: 1.7;">
                      The following product is running low on stock:
                    </p>
                    <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                      <tr>
                        <td style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; font-weight: 600;">Product:</td>
                        <td style="padding: 12px; background-color: #ffffff; border: 1px solid #e9ecef;">${params.productName}</td>
                      </tr>
                      <tr>
                        <td style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; font-weight: 600;">SKU:</td>
                        <td style="padding: 12px; background-color: #ffffff; border: 1px solid #e9ecef;">${params.sku}</td>
                      </tr>
                      <tr>
                        <td style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; font-weight: 600;">Current Stock:</td>
                        <td style="padding: 12px; background-color: #ffffff; border: 1px solid #e9ecef; color: #dc2626; font-weight: 600;">${params.currentStock}</td>
                      </tr>
                      <tr>
                        <td style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; font-weight: 600;">Minimum Stock:</td>
                        <td style="padding: 12px; background-color: #ffffff; border: 1px solid #e9ecef;">${params.minStock}</td>
                      </tr>
                    </table>
                    <p style="margin: 20px 0 0 0; color: #333333; font-size: 15px; line-height: 1.7;">
                      Please reorder this product to avoid stockouts.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 20px 40px; background-color: #f8f9fa; border-top: 1px solid #e9ecef;">
                    <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5; text-align: center;">
                      ${process.env.COMPANY_NAME || 'Bytix'} • ${new Date().getFullYear()}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    text: `Low Stock Alert\n\nProduct: ${params.productName}\nSKU: ${params.sku}\nCurrent Stock: ${params.currentStock}\nMinimum Stock: ${params.minStock}\n\nPlease reorder this product to avoid stockouts.`
  }),
  
  orderConfirmation: (params: {
    orderNumber: string;
    customerName: string;
    items: Array<{ name: string; quantity: number; price: number }>;
    total: number;
  }) => ({
    subject: `Order Confirmation #${params.orderNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4;">
        <table role="presentation" style="width: 100%; border-collapse: collapse;">
          <tr>
            <td align="center" style="padding: 40px 20px;">
              <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <tr>
                  <td style="padding: 30px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                    <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 600;">
                      Order Confirmation
                    </h1>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 40px;">
                    <p style="margin: 0 0 16px 0; color: #333333; font-size: 15px; line-height: 1.7;">
                      Hi ${params.customerName},
                    </p>
                    <p style="margin: 0 0 16px 0; color: #333333; font-size: 15px; line-height: 1.7;">
                      Thank you for your order! Your order #${params.orderNumber} has been confirmed.
                    </p>
                    <h2 style="margin: 24px 0 16px 0; color: #333333; font-size: 18px; font-weight: 600;">Order Details</h2>
                    <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                      <thead>
                        <tr>
                          <th style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; text-align: left; font-weight: 600;">Item</th>
                          <th style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; text-align: center; font-weight: 600;">Qty</th>
                          <th style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; text-align: right; font-weight: 600;">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${params.items.map(item => `
                          <tr>
                            <td style="padding: 12px; background-color: #ffffff; border: 1px solid #e9ecef;">${item.name}</td>
                            <td style="padding: 12px; background-color: #ffffff; border: 1px solid #e9ecef; text-align: center;">${item.quantity}</td>
                            <td style="padding: 12px; background-color: #ffffff; border: 1px solid #e9ecef; text-align: right;">$${item.price.toFixed(2)}</td>
                          </tr>
                        `).join('')}
                        <tr>
                          <td colspan="2" style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; font-weight: 600; text-align: right;">Total:</td>
                          <td style="padding: 12px; background-color: #f8f9fa; border: 1px solid #e9ecef; text-align: right; font-weight: 600; color: #667eea;">$${params.total.toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 20px 40px; background-color: #f8f9fa; border-top: 1px solid #e9ecef;">
                    <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5; text-align: center;">
                      ${process.env.COMPANY_NAME || 'Bytix'} • ${new Date().getFullYear()}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
    text: `Order Confirmation #${params.orderNumber}\n\nHi ${params.customerName},\n\nThank you for your order!\n\nOrder Details:\n${params.items.map(item => `${item.name} x${item.quantity} - $${item.price.toFixed(2)}`).join('\n')}\n\nTotal: $${params.total.toFixed(2)}`
  })
}
