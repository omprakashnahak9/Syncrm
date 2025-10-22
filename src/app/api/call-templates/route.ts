import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { supabaseAdmin } from "@/lib/supabase"
import { z } from "zod"

const createTemplateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  task: z.string().min(10, "Task must be at least 10 characters"),
  voice: z.string().default('maya'),
  language: z.string().default('en'),
  model: z.string().default('enhanced'),
  maxDuration: z.number().min(30).max(600).default(300),
  voiceSettings: z.object({
    speed: z.number().min(0.5).max(2.0).default(1.0),
    stability: z.number().min(0).max(1).default(0.5),
    similarity_boost: z.number().min(0).max(1).default(0.75),
  }).optional(),
  isDefault: z.boolean().default(false),
})

// GET - Fetch all call templates for the authenticated user
export async function GET() {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { data: templates, error } = await supabaseAdmin
      .from('CallTemplate')
      .select('*')
      .eq('userId', session.user.id)
      .order('isDefault', { ascending: false })
      .order('createdAt', { ascending: false })

    if (error) {
      console.error('Error fetching call templates:', error)
      return NextResponse.json(
        { error: "Failed to fetch call templates" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      templates: templates || []
    })

  } catch (error) {
    console.error("Call Templates API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

// POST - Create a new call template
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
    const validatedData = createTemplateSchema.parse(body)

    // If setting as default, unset other defaults
    if (validatedData.isDefault) {
      await supabaseAdmin
        .from('CallTemplate')
        .update({ isDefault: false })
        .eq('userId', session.user.id)
        .eq('isDefault', true)
    }

    const { data: template, error } = await supabaseAdmin
      .from('CallTemplate')
      .insert({
        userId: session.user.id,
        name: validatedData.name,
        description: validatedData.description,
        task: validatedData.task,
        voice: validatedData.voice,
        language: validatedData.language,
        model: validatedData.model,
        maxDuration: validatedData.maxDuration,
        voiceSettings: validatedData.voiceSettings || {
          speed: 1.0,
          stability: 0.5,
          similarity_boost: 0.75
        },
        isDefault: validatedData.isDefault,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating call template:', error)
      return NextResponse.json(
        { error: "Failed to create call template" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Call template created successfully",
      template
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      )
    }

    console.error("Create call template error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}