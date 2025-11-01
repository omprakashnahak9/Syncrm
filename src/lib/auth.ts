import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { supabaseAdmin } from "@/lib/supabase"
import bcrypt from "bcryptjs"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          console.error("Missing credentials")
          return null
        }

        try {
          console.log("=== AUTH DEBUG ===")
          console.log("Attempting to authenticate:", credentials.email)
          console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL)
          console.log("Service Role Key configured:", !!process.env.SUPABASE_SERVICE_ROLE_KEY)
          
          // Use Supabase client instead of Prisma
          const { data: user, error } = await supabaseAdmin
            .from('User')
            .select('*')
            .eq('email', credentials.email as string)
            .single()

          if (error) {
            console.error("=== SUPABASE ERROR ===")
            console.error("Error code:", error.code)
            console.error("Error message:", error.message)
            console.error("Error details:", error.details)
            console.error("Error hint:", error.hint)
            console.error("=====================")
            return null
          }

          if (!user) {
            console.error("User not found in database:", credentials.email)
            return null
          }

          if (!user.password) {
            console.error("User has no password set:", credentials.email)
            return null
          }

          console.log("User found, verifying password...")
          const isPasswordValid = await bcrypt.compare(
            credentials.password as string,
            user.password
          )

          if (!isPasswordValid) {
            console.error("Invalid password for user:", credentials.email)
            return null
          }

          console.log("Authentication successful for:", credentials.email)
          console.log("==================")

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          }
        } catch (error) {
          console.error("=== AUTH EXCEPTION ===")
          console.error("Error type:", error instanceof Error ? error.constructor.name : typeof error)
          console.error("Error message:", error instanceof Error ? error.message : String(error))
          console.error("Full error:", error)
          console.error("=====================")
          return null
        }
      }
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!
        session.user.role = token.role as string
      }
      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
})