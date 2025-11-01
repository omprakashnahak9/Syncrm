import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST() {
  try {
    console.log('Adding email tracking fields to AICall table...');

    // Check if columns already exist
    const { data: existingColumns, error: checkError } = await supabaseAdmin
      .from('AICall')
      .select('emailSent, emailSentAt')
      .limit(1);

    if (!checkError) {
      return NextResponse.json({
        success: true,
        message: 'Email tracking fields already exist',
        alreadyExists: true
      });
    }

    // If columns don't exist, we need to add them via raw SQL
    // Since we can't execute raw SQL directly, we'll use a workaround
    // by attempting an insert with the new fields
    
    return NextResponse.json({
      success: false,
      error: 'Please run the SQL manually in Supabase Dashboard',
      sql: `ALTER TABLE "AICall" 
ADD COLUMN IF NOT EXISTS "emailSent" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "emailSentAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "AICall_emailSent_idx" ON "AICall"("emailSent");`,
      instructions: [
        '1. Go to https://supabase.com/dashboard',
        '2. Select your project',
        '3. Go to SQL Editor',
        '4. Copy and paste the SQL above',
        '5. Click Run'
      ]
    });

  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error',
        sql: `ALTER TABLE "AICall" 
ADD COLUMN IF NOT EXISTS "emailSent" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "emailSentAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "AICall_emailSent_idx" ON "AICall"("emailSent");`
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Check if email fields exist
    const { data, error } = await supabaseAdmin
      .from('AICall')
      .select('id, emailSent, emailSentAt')
      .limit(1);

    if (error) {
      if (error.message.includes('column') && error.message.includes('does not exist')) {
        return NextResponse.json({
          success: false,
          fieldsExist: false,
          message: 'Email tracking fields do not exist yet',
          error: error.message
        });
      }
      throw error;
    }

    return NextResponse.json({
      success: true,
      fieldsExist: true,
      message: 'Email tracking fields exist and are working!',
      sample: data
    });

  } catch (error) {
    console.error('Error checking fields:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
