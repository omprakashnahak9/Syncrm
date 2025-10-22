import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"

export async function POST() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = session.user.id

    // Create sample customers
    const sampleCustomers = [
      {
        userId,
        name: "Acme Corporation",
        email: "contact@acme.com",
        phone: "+1-555-0123",
        company: "Acme Corp",
        status: "active",
        totalValue: 15000.00
      },
      {
        userId,
        name: "TechStart Inc",
        email: "hello@techstart.com",
        phone: "+1-555-0124",
        company: "TechStart Inc",
        status: "active",
        totalValue: 8500.00
      },
      {
        userId,
        name: "Global Solutions",
        email: "info@globalsolutions.com",
        phone: "+1-555-0125",
        company: "Global Solutions LLC",
        status: "active",
        totalValue: 22000.00
      }
    ]

    // Create sample leads
    const sampleLeads = [
      {
        userId,
        name: "Quantum Systems",
        email: "sales@quantum.com",
        phone: "+1-555-0126",
        company: "Quantum Systems",
        source: "website",
        status: "new",
        value: 12000.00
      },
      {
        userId,
        name: "Innovation Labs",
        email: "contact@innovationlabs.com",
        phone: "+1-555-0127",
        company: "Innovation Labs",
        source: "referral",
        status: "qualified",
        value: 18000.00
      },
      {
        userId,
        name: "Future Tech Corp",
        email: "info@futuretech.com",
        phone: "+1-555-0128",
        company: "Future Tech Corp",
        source: "cold_call",
        status: "contacted",
        value: 25000.00
      },
      {
        userId,
        name: "Digital Solutions",
        email: "hello@digitalsol.com",
        phone: "+1-555-0129",
        company: "Digital Solutions Inc",
        source: "trade_show",
        status: "converted",
        value: 35000.00
      }
    ]

    // Create sample activity logs
    const sampleActivities = [
      {
        userId,
        type: "Customer Call",
        description: "15-minute call with Acme Corp about premium plan upgrade",
        entityType: "customer",
        entityId: "1"
      },
      {
        userId,
        type: "Email Sent",
        description: "Follow-up proposal sent to TechStart Inc regarding enterprise solution",
        entityType: "customer", 
        entityId: "2"
      },
      {
        userId,
        type: "Lead Created",
        description: "New lead Quantum Systems added from website contact form",
        entityType: "lead",
        entityId: "1"
      }
    ]

    // Create sample call templates with improved error handling
    const sampleTemplates = [
      {
        userId,
        name: "Sales Outreach",
        description: "Professional sales outreach call for new leads",
        task: `You are a friendly sales representative calling to introduce our CRM solution.

IMPORTANT: If you encounter any technical issues or can't hear the person clearly, politely say: "I apologize, I'm experiencing some technical difficulties. Would it be okay if I send you an email instead with all the information?"

Your conversation flow:
1. Greet warmly: "Hi, this is calling from our CRM company. Am I speaking with the right person?"
2. Wait for response and confirm you can hear them clearly
3. If they can talk: "Great! I'm calling to share how our CRM solution can help streamline your sales and customer management. Do you have 2 minutes?"
4. If yes, briefly explain: "Our CRM helps businesses track leads, automate follow-ups, and close more deals. Many clients see a 30% increase in efficiency."
5. Gauge interest: "Does this sound like something that could benefit your team?"
6. If interested: "Wonderful! I'd love to schedule a quick 15-minute demo. What day works best for you this week?"
7. If not interested: "No problem! Can I send you some information via email for future reference?"
8. Close politely: "Thank you for your time! Have a great day."

Remember: Be conversational, listen actively, and adapt based on their responses. If you face any issues, offer to reconnect via email.`,
        voice: "maya",
        maxDuration: 300,
        isDefault: true
      },
      {
        userId,
        name: "Follow-up Call",
        description: "Warm follow-up call for existing leads",
        task: `You are calling to follow up on a previous conversation about our CRM solution.

IMPORTANT: If you experience technical issues, say: "I'm sorry, I'm having some audio trouble. Would you prefer if I send you an email summary instead?"

Your approach:
1. Warm greeting: "Hi, this is calling from our CRM company. We spoke recently about our CRM solution. Is now a good time to chat briefly?"
2. Confirm audio: "Can you hear me clearly?"
3. Reference previous conversation: "Last time we discussed how our CRM could help with your sales process. Have you had a chance to think about it?"
4. Address concerns: Listen to any questions or concerns and address them
5. Next steps: "Based on our conversation, would you like to schedule a demo or get pricing information?"
6. Close: "Great! I'll send you an email with all the details. You'll hear from us within 24 hours."

Be patient, empathetic, and solution-focused. If they're busy, offer to schedule a better time.`,
        voice: "ryan",
        maxDuration: 240,
        isDefault: false
      },
      {
        userId,
        name: "Quick Check-in",
        description: "Brief check-in call to maintain relationship",
        task: `You are making a quick check-in call to see how things are going.

IMPORTANT: If there are any technical problems, say: "I'm having some connection issues. Let me send you a quick email instead to check in."

Your approach:
1. Friendly greeting: "Hi! This is a quick call to check in and see how everything is going with your business."
2. Confirm they can hear you: "Can you hear me okay?"
3. Ask about their needs: "How have things been? Any challenges we could help with?"
4. Listen actively and respond appropriately
5. Offer help: "If there's anything we can do to support you, please let me know."
6. Close warmly: "Thanks for taking my call! Have a wonderful day."

Keep it brief (under 2 minutes), friendly, and focused on building the relationship.`,
        voice: "sophia",
        maxDuration: 180,
        isDefault: false
      }
    ]

    // Insert sample data
    const [customersResult, leadsResult, activitiesResult, templatesResult] = await Promise.all([
      supabaseAdmin.from('Customer').insert(sampleCustomers),
      supabaseAdmin.from('Lead').insert(sampleLeads),
      supabaseAdmin.from('ActivityLog').insert(sampleActivities),
      supabaseAdmin.from('CallTemplate').insert(sampleTemplates)
    ])

    // Check for errors
    if (customersResult.error) {
      console.error("Error creating customers:", customersResult.error)
    }
    if (leadsResult.error) {
      console.error("Error creating leads:", leadsResult.error)
    }
    if (activitiesResult.error) {
      console.error("Error creating activities:", activitiesResult.error)
    }
    if (templatesResult.error) {
      console.error("Error creating call templates:", templatesResult.error)
    }

    return NextResponse.json({
      success: true,
      message: "Sample data created successfully!",
      data: {
        customers: sampleCustomers.length,
        leads: sampleLeads.length,
        activities: sampleActivities.length,
        callTemplates: sampleTemplates.length
      }
    })

  } catch (error) {
    console.error("Sample data creation error:", error)
    return NextResponse.json(
      { error: "Failed to create sample data" },
      { status: 500 }
    )
  }
}