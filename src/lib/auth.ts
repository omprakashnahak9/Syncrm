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
          // Use Supabase client instead of Prisma
          const { data: user, error } = await supabaseAdmin
            .from('User')
            .select('*')
            .eq('email', credentials.email as string)
            .single()

          if (error) {
            console.error("❌ Auth error:", error.message)
            return null
          }

          if (!user) {
            console.error("❌ User not found:", credentials.email)
            return null
          }

          if (!user.password) {
            console.error("❌ User has no password set:", credentials.email)
            return null
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password as string,
            user.password
          )

          if (!isPasswordValid) {
            console.error("❌ Invalid password for:", credentials.email)
            return null
          }

          console.log("✅ Authentication successful:", credentials.email)

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
          }
        } catch (error) {
          console.error("❌ Auth exception:", error instanceof Error ? error.message : String(error))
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