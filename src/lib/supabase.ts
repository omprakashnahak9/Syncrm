import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

console.log('=== SUPABASE CONFIGURATION ===')
console.log('Supabase URL:', supabaseUrl)
console.log('Anon Key configured:', !!supabaseAnonKey)
console.log('Service Role Key configured:', !!supabaseServiceRoleKey)
console.log('==============================')

if (!supabaseUrl || !supabaseAnonKey) {
  const error = 'Missing Supabase environment variables. Please check your .env.local file.'
  console.error('❌', error)
  throw new Error(error)
}

// Validate URL format
try {
  new URL(supabaseUrl)
} catch (e) {
  const error = `Invalid NEXT_PUBLIC_SUPABASE_URL format: ${supabaseUrl}`
  console.error('❌', error)
  throw new Error(error)
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// For server-side operations that need elevated permissions
if (!supabaseServiceRoleKey) {
  console.warn('⚠️  SUPABASE_SERVICE_ROLE_KEY is missing. Admin operations will not work.')
}

export const supabaseAdmin = supabaseServiceRoleKey 
  ? createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  : supabase // Fallback to regular client if service role key is missing

console.log('✅ Supabase clients initialized successfully')